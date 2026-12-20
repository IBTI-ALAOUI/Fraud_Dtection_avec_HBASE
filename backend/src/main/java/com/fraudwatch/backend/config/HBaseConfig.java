package com.fraudwatch.backend.config;

import org.apache.hadoop.hbase.HBaseConfiguration;
import org.apache.hadoop.hbase.client.Connection;
import org.apache.hadoop.hbase.client.ConnectionFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.IOException;

@Configuration
public class HBaseConfig {

    /** Une seule connexion pour toute l'application : elle est thread-safe et coûteuse à créer. */
    @Bean(destroyMethod = "close")
    public Connection hbaseConnection(
            @Value("${hbase.zookeeper.quorum}") String quorum,
            @Value("${hbase.zookeeper.port}") String port) throws IOException {
        org.apache.hadoop.conf.Configuration conf = HBaseConfiguration.create();
        conf.set("hbase.zookeeper.quorum", quorum);
        conf.set("hbase.zookeeper.property.clientPort", port);
        // Par défaut le client réessaie pendant plusieurs minutes : on échoue vite si HBase est arrêté
        conf.setInt("hbase.client.retries.number", 3);
        conf.setInt("hbase.client.pause", 200);
        conf.setInt("hbase.rpc.timeout", 10_000);
        conf.setInt("hbase.client.operation.timeout", 20_000);
        conf.setInt("hbase.client.meta.operation.timeout", 20_000);
        conf.setInt("hbase.client.scanner.timeout.period", 20_000);
        conf.setInt("zookeeper.recovery.retry", 1);
        return ConnectionFactory.createConnection(conf);
    }
}
