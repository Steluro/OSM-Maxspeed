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
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.util.zip.GZIPInputStream;
import javax.xml.stream.XMLStreamException;


@Service
@Slf4j 
@RequiredArgsConstructor 
public class GeofabrikService {

    public final GeofabrikClient geofabrikClient;

    public Mono<Void> fetchZIP(){
        log.info("GeofabrikService fetchZIP");
        return geofabrikClient.get()
                .flatMap(this::read).then();
            }

    public Mono<Void> read(GZIPExport zip){
        log.info("GeofabrikService read");
        return Mono.fromRunnable(() -> {
            
            try(
                InputStream byteStream = new ByteArrayInputStream(zip.content());
                GZIPInputStream gzipStream = new GZIPInputStream(byteStream);
                ){  
                    HashMap<String, List<String>> ways = new HashMap<>();
                    XMLInputFactory factory = XMLInputFactory.newInstance();
                    XMLStreamReader reader = factory.createXMLStreamReader(gzipStream); 

                    int i= 0;
                    while(reader.hasNext() && i <30){
                        
                        int parentEvent = reader.next();                        
                        if (parentEvent == XMLStreamConstants.START_ELEMENT) {
                            String parentName = reader.getLocalName();

                            if ("way".equals(parentName)){
                                String id = reader.getAttributeValue(null,"id");
                                String user = reader.getAttributeValue(null, "user");
                                List<String> data = new ArrayList<>();
                                data.add("user=" + user);

                                while (reader.hasNext()) {
                                    int childEvent = reader.next();
                                    if (childEvent == XMLStreamConstants.END_ELEMENT
                                            && "way".equals(reader.getLocalName())) {
                                        break;
                                    }
                                    if (childEvent == XMLStreamConstants.START_ELEMENT
                                            && "tag".equals(reader.getLocalName())) {

                                        String key = reader.getAttributeValue(null, "k");

                                        if ("maxspeed".equals(key) || "highway".equals(key)){
                                            String value = reader.getAttributeValue(null,"v");
                                            data.add(key + "=" + value);
                                        }
                                    }
                                }     
                                ways.put(id, data);
                                i++;
                            }           
                        }
                    }
                    ways.forEach((id, data) -> log.info("way {}: {}", id, data));
                    reader.close();
               
            } catch (IOException | XMLStreamException e){
                e.printStackTrace();
            }
        });
    }
}

