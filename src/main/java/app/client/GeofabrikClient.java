package com.maxspeed.app.client;

import lombok.extern.slf4j.Slf4j;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import com.maxspeed.app.model.GZIPExport;


@Component
@Slf4j
@RequiredArgsConstructor
public class GeofabrikClient {

    private final WebClient geofabrikWebClient;

    public Mono<GZIPExport> get() {
        log.info("GeofabrikClient get");
        return geofabrikWebClient
                .get()
                .uri("/minute/007/397/966.osc.gz")
                .retrieve()
                .bodyToMono(byte[].class)
                .map(GZIPExport::new);
    }
}