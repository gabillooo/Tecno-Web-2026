import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'app-home-ciudadano',
  templateUrl: './home-ciudadano.component.html',
  styleUrls: ['./home-ciudadano.component.css'],
})
export class HomeCiudadanoComponent implements OnInit, OnDestroy {
  indiceActual = 0;
  private temporizador?: ReturnType<typeof setInterval>;

  readonly secciones = [
    {
      sello: 'ATENCIÓN CIUDADANA',
      titulo: 'Trámites municipales, más simples',
      descripcion: 'Este portal reúne la información de permisos municipales, sus requisitos y el seguimiento de tus solicitudes para que puedas gestionar tus trámites en un solo lugar.',
      accion: '',
      enlace: '',
    },
    {
      sello: 'SEGUIMIENTO',
      titulo: 'Mis trámites',
      descripcion: 'Consulta el estado y las actualizaciones de tus solicitudes cuando quieras.',
      accion: 'Ver mis trámites',
      enlace: '/ciudadano/solicitudes',
    },
    {
      sello: 'CATÁLOGO MUNICIPAL',
      titulo: 'Permisos disponibles',
      descripcion: 'Revisa los permisos municipales, junto con sus requisitos, tarifas y plazos estimados.',
      accion: 'Explorar permisos',
      enlace: '/ciudadano/permisos',
    },
    {
      sello: 'INICIA EN LÍNEA',
      titulo: 'Nueva solicitud',
      descripcion: 'Elige el permiso que necesitas y comienza tu trámite desde este portal.',
      accion: 'Solicitar permiso',
      enlace: '/ciudadano/nueva-solicitud',
    },
  ];

  ngOnInit(): void {
    this.reanudar();
  }

  ngOnDestroy(): void {
    this.pausar();
  }

  irA(indice: number): void {
    this.indiceActual = indice;
    this.reanudar();
  }

  siguiente(): void {
    this.indiceActual = (this.indiceActual + 1) % this.secciones.length;
  }

  anterior(): void {
    this.indiceActual = (this.indiceActual - 1 + this.secciones.length) % this.secciones.length;
  }

  pausar(): void {
    if (this.temporizador) {
      clearInterval(this.temporizador);
      this.temporizador = undefined;
    }
  }

  reanudar(): void {
    this.pausar();
    this.temporizador = setInterval(() => this.siguiente(), 6000);
  }
}
