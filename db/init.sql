CREATE TABLE route (
    id BIGINT PRIMARY KEY,
    maxspeed VARCHAR(50),
    source_maxspeed VARCHAR(50),
    highway VARCHAR(50)
);

CREATE TABLE contribution (
    id BIGSERIAL PRIMARY KEY,
    route_id BIGINT NOT NULL,
    user_id VARCHAR(50),
    date TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    maxspeed_avant VARCHAR(50),
    maxspeed_apres VARCHAR(50),

    FOREIGN KEY (route_id) REFERENCES route(id)
);