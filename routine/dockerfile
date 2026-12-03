FROM maven:3.9.9-eclipse-temurin-21 AS builder

WORKDIR /app/routine

COPY pom.xml ./

RUN mvn -B dependency:go-offline

COPY src ./src

RUN mvn clean install

CMD ["mvn", "spring-boot:run"]

FROM eclipse-temurin:21-jre

COPY --from=builder /app/routine/target/my-app-1.jar /

ENTRYPOINT ["java", "-jar", "/my-app-1.jar"]