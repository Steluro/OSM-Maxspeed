package com.maxspeed.app.service;

import org.springframework.stereotype.Service;
import com.maxspeed.app.client.GeofabrikClient;
import com.maxspeed.app.model.GZIPExport;
import com.maxspeed.app.persistence.dto.WayDto;
import com.maxspeed.app.persistence.mapper.WayMapper;
import com.maxspeed.app.persistence.model.Way;
import com.maxspeed.app.persistence.repository.WayRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.time.Instant;
import java.util.stream.Collectors;
import javax.xml.stream.XMLInputFactory;
import javax.xml.stream.XMLStreamConstants;
import javax.xml.stream.XMLStreamReader;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.io.IOException;
import java.util.zip.GZIPInputStream;
import javax.xml.stream.XMLStreamException;


@Service
@Slf4j 
@RequiredArgsConstructor 
public class GeofabrikService {

    private final GeofabrikClient geofabrikClient;
    private final WayRepository wayRepository;
    private final WayMapper wayMapper;

    public Mono<Void> fetchZIP(){
        log.info("GeofabrikService fetchZIP");
        return geofabrikClient.get()
                .flatMap(this::read).then();
    }

    public Mono<Void> read(GZIPExport zip){
        log.info("GeofabrikService read");
        return Mono.<Void>fromRunnable(() -> {
            List<WayDto> ways = new ArrayList<>();
            try(
                InputStream byteStream = new ByteArrayInputStream(zip.content());
                GZIPInputStream gzipStream = new GZIPInputStream(byteStream);
            ){
                XMLInputFactory factory = XMLInputFactory.newInstance();
                XMLStreamReader reader = factory.createXMLStreamReader(gzipStream);
                try {
                    int waysRead = 0;
                    while(reader.hasNext() && waysRead < 50){
                        if (readParent(reader, ways)) {
                            waysRead++;
                        }
                    }
                } finally {
                    reader.close();
                }
                Set<Long> incomingIds = ways.stream()
                        .map(WayDto::idOSM)
                        .collect(Collectors.toSet());
                Set<Long> existingIds = new HashSet<>();
                wayRepository.findAllById(incomingIds)
                        .forEach(way -> existingIds.add(way.getIdOSM()));

                Map<Long, Way> newWays = new LinkedHashMap<>();
                for (WayDto way : ways) {
                    if (!existingIds.contains(way.idOSM())) {
                        newWays.putIfAbsent(way.idOSM(), wayMapper.toEntity(way));
                    }
                }

                wayRepository.saveAll(newWays.values());
                log.info("Persisted {} new Geofabrik ways; skipped {} already stored",
                        newWays.size(), existingIds.size());
            } catch (IOException | XMLStreamException e){
                throw new IllegalStateException("Unable to read Geofabrik OSM data", e);
            }
        }).subscribeOn(Schedulers.boundedElastic());
    }

    private boolean readParent(XMLStreamReader reader, List<WayDto> ways) throws XMLStreamException {
        int parentEvent = reader.next();
        if (parentEvent == XMLStreamConstants.START_ELEMENT
                && "way".equals(reader.getLocalName())) {
            Long id = Long.valueOf(reader.getAttributeValue(null, "id"));
            String timestamp = reader.getAttributeValue(null, "timestamp");
            Map<String, String> tags = new HashMap<>();
            readChild(reader, tags);
            String maxspeed = tags.get("maxspeed");
            ways.add(new WayDto(
                    id,
                    timestamp == null ? null : Instant.parse(timestamp),
                    tags.get("highway"),
                    parseMaxspeed(maxspeed),
                    tags.get("name")
            ));
            return true;
        }
        return false;
    }

    private void readChild(XMLStreamReader reader, Map<String, String> tags) throws XMLStreamException {
        while (reader.hasNext()) {
            int childEvent = reader.next();
            if (childEvent == XMLStreamConstants.END_ELEMENT
                    && "way".equals(reader.getLocalName())) {
                break;
            }

            if (childEvent == XMLStreamConstants.START_ELEMENT
                    && "tag".equals(reader.getLocalName())) {
                String key = reader.getAttributeValue(null, "k");
                if ("maxspeed".equals(key) || "highway".equals(key) || "name".equals(key)) {
                    String value = reader.getAttributeValue(null, "v");
                    tags.put(key, value);
                }
            }
        }
    }

    private Integer parseMaxspeed(String maxspeed) {
        if (maxspeed == null) {
            return null;
        }
        try {
            return Integer.valueOf(maxspeed);
        } catch (NumberFormatException e) {
            log.warn("Skipping non-numeric maxspeed value: {}", maxspeed);
            return null;
        }
    }
}
