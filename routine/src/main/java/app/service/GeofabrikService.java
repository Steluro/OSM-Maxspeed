package com.maxspeed.app.service;

import org.springframework.stereotype.Service;
import com.maxspeed.app.client.GeofabrikClient;
import com.maxspeed.app.model.GZIPExport;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.ArrayList;
import java.util.List;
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

    public final GeofabrikClient geofabrikClient;
    private final HashMap<String, List<String>> ways = new HashMap<>();

    public Mono<Void> fetchZIP(){
        log.info("GeofabrikService fetchZIP");
        return geofabrikClient.get()
                .flatMap(this::read).then();
    }

    public Mono<Void> read(GZIPExport zip){
        log.info("GeofabrikService read");
        return Mono.fromRunnable(() -> {
            ways.clear();
            try(
                InputStream byteStream = new ByteArrayInputStream(zip.content());
                GZIPInputStream gzipStream = new GZIPInputStream(byteStream);
            ){
                XMLInputFactory factory = XMLInputFactory.newInstance();
                XMLStreamReader reader = factory.createXMLStreamReader(gzipStream);
                try {
                    int waysRead = 0;
                    while(reader.hasNext() && waysRead < 50){
                        if (readParent(reader)) {
                            waysRead++;
                        }
                    }
                } finally {
                    reader.close();
                }
                ways.forEach((id, data) -> log.info("way {}: {}", id, data));
            } catch (IOException | XMLStreamException e){
                throw new IllegalStateException("Unable to read Geofabrik OSM data", e);
            }
        });
    }

    private boolean readParent(XMLStreamReader reader) throws XMLStreamException {
        int parentEvent = reader.next();
        if (parentEvent == XMLStreamConstants.START_ELEMENT
                && "way".equals(reader.getLocalName())) {
            String id = reader.getAttributeValue(null, "id");
            String user = reader.getAttributeValue(null, "user");
            List<String> data = new ArrayList<>();
            data.add("user=" + user);

            readChild(reader, data);
            ways.put(id, data);
            return true;
        }
        return false;
    }

    private void readChild(XMLStreamReader reader, List<String> data) throws XMLStreamException {
        while (reader.hasNext()) {
            int childEvent = reader.next();
            if (childEvent == XMLStreamConstants.END_ELEMENT
                    && "way".equals(reader.getLocalName())) {
                break;
            }

            if (childEvent == XMLStreamConstants.START_ELEMENT
                    && "tag".equals(reader.getLocalName())) {
                String key = reader.getAttributeValue(null, "k");
                if ("maxspeed".equals(key) || "highway".equals(key)) {
                    String value = reader.getAttributeValue(null, "v");
                    data.add(key + "=" + value);
                }
            }
        }
    }
}

