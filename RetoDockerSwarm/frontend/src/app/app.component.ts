import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  parcelas: any[] = [];
  parcelaActual: any = { nombre: '', cultivo: '', estado: 'Activo' };
  apiUrl = 'http://' + window.location.hostname + ':8080/api/parcelas';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.cargarParcelas();
  }

  cargarParcelas() {
    this.http.get<any[]>(this.apiUrl).subscribe(data => {
      this.parcelas = data;
    });
  }

  guardarParcela() {
    if (this.parcelaActual.id) {
      this.http.put(`${this.apiUrl}/${this.parcelaActual.id}`, this.parcelaActual).subscribe(() => {
        this.cargarParcelas();
        this.limpiarFormulario();
      });
    } else {
      this.http.post(this.apiUrl, this.parcelaActual).subscribe(() => {
        this.cargarParcelas();
        this.limpiarFormulario();
      });
    }
  }

  editarParcela(p: any) {
    this.parcelaActual = { ...p };
  }

  eliminarParcela(id: number) {
    this.http.delete(`${this.apiUrl}/${id}`).subscribe(() => {
      this.cargarParcelas();
    });
  }

  limpiarFormulario() {
    this.parcelaActual = { nombre: '', cultivo: '', estado: 'Activo' };
  }
}
