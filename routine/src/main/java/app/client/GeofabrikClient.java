package com.maxspeed.app.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import com.maxspeed.app.model.GZIPExport;


@Component
@Slf4j
public class GeofabrikClient {

    private final WebClient geofabrikWebClient;
    private final String path;

    public GeofabrikClient(
            WebClient geofabrikWebClient,
            @Value("${geofabrik.path}") String path) {
        this.geofabrikWebClient = geofabrikWebClient;
        this.path = path;
    }

    public Mono<GZIPExport> get() {
        log.info("GeofabrikClient get");
        return geofabrikWebClient
                .get()
                .uri(path)
                .retrieve()
                .bodyToMono(byte[].class)
                .map(GZIPExport::new);
    }
}