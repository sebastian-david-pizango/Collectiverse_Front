package com.collectiverse.collectiverse.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS para el front Angular (dev server local y Codespaces).
 * Aunque el proxy de Angular hace que el navegador llame a su mismo origen, el proxy reenvía el
 * header Origin original y con changeOrigin cambia el Host a localhost:8080, así que Spring lo ve
 * como una petición cross-origin y la valida contra esta lista.
 */
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOriginPatterns(
                                "http://localhost:*",       // cualquier puerto (4200, 4201...)
                                "http://127.0.0.1:*",       // 127.0.0.1 es otro origen distinto de localhost
                                "https://*.app.github.dev") // Codespaces
                        .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                        .allowedHeaders("*");
            }
        };
    }
}