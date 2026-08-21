package com.example.backend.controller;

import com.example.backend.model.Parcela;
import com.example.backend.repository.ParcelaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/parcelas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Para permitir peticiones del frontend en Angular
public class ParcelaController {

    private final ParcelaRepository repository;

    @GetMapping
    public Flux<Parcela> getAll() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Mono<Parcela> getById(@PathVariable String id) {
        return repository.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<Parcela> create(@RequestBody Parcela parcela) {
        return repository.save(parcela);
    }

    @PutMapping("/{id}")
    public Mono<Parcela> update(@PathVariable String id, @RequestBody Parcela parcela) {
        return repository.findById(id)
                .flatMap(existing -> {
                    existing.setNombre(parcela.getNombre());
                    existing.setCultivo(parcela.getCultivo());
                    existing.setEstado(parcela.getEstado());
                    return repository.save(existing);
                });
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public Mono<Void> delete(@PathVariable String id) {
        return repository.deleteById(id);
    }
}
