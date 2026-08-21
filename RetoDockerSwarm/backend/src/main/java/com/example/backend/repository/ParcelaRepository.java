package com.example.backend.repository;

import com.example.backend.model.Parcela;
import org.springframework.data.mongodb.repository.ReactiveMongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ParcelaRepository extends ReactiveMongoRepository<Parcela, String> {
}
