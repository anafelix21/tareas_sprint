package com.example.backend.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Document(collection = "parcelas")
public class Parcela {
    @Id
    private String id;
    private String nombre;
    private String cultivo;
    private String estado;
}
