import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Observable, combineLatest, forkJoin, map, of } from 'rxjs';
import { EstadoSolicitud } from '../../../../core/enums/estado-solicitud.enum';
import { Solicitud } from '../../../../core/models/solicitud.model';
import { Usuario } from '../../../../core/models/usuario.model';
import { AuthService } from '../../../../core/services/auth.service';
import { PermisosService } from '../../../../core/services/permisos.service';
import { SolicitudesService } from '../../../../core/services/solicitudes.service';

interface TramitePago {
  solicitud: Solicitud;
  monto: number;
}

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css'],
})
export class CarritoComponent implements OnInit {
  usuario: Usuario | null = null;
  tramites$!: Observable<TramitePago[]>;
  cargando = false;
  pagoCompletado = false;
  error = '';
  seleccionados: Record<string, boolean> = {};

  readonly form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    rut: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    direccion: ['', Validators.required],
    titular: ['', Validators.required],
    tarjeta: ['', [Validators.required, Validators.pattern(/^(?:\d[ -]?){15}\d$/)]],
    vencimiento: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService,
    private readonly solicitudes: SolicitudesService,
    private readonly permisos: PermisosService
  ) {}

  ngOnInit(): void {
    this.usuario = this.auth.usuarioActual;
    if (this.usuario) {
      this.form.patchValue({
        nombre: this.usuario.nombre,
        rut: this.usuario.rut ?? '',
        email: this.usuario.email,
        direccion: this.usuario.direccion ?? '',
      });
    }

    const solicitudes$ = this.usuario
      ? this.solicitudes.misSolicitudes(this.usuario.id)
      : of([] as Solicitud[]);
    this.tramites$ = combineLatest([
      solicitudes$,
      this.permisos.listar(false),
    ]).pipe(
      map(([solicitudes, permisos]) => solicitudes
        .filter((solicitud) => solicitud.estado === EstadoSolicitud.RESUELTO && !solicitud.comprobantePago)
        .map((solicitud) => ({
          solicitud,
          monto: permisos.find((permiso) => permiso.id === solicitud.tipoPermisoId)?.tarifa ?? 0,
        }))
        .map((item) => {
          if (this.seleccionados[item.solicitud.id] === undefined) {
            this.seleccionados[item.solicitud.id] = true;
          }
          return item;
        }))
    );
  }

  alternarSeleccion(id: string, seleccionado: boolean): void {
    this.seleccionados[id] = seleccionado;
  }

  tramitesSeleccionados(tramites: TramitePago[]): TramitePago[] {
    return tramites.filter((item) => this.seleccionados[item.solicitud.id]);
  }

  total(tramites: TramitePago[]): number {
    return this.tramitesSeleccionados(tramites).reduce((suma, item) => suma + item.monto, 0);
  }

  pagar(tramites: TramitePago[]): void {
    const tramitesAPagar = this.tramitesSeleccionados(tramites);
    if (tramitesAPagar.length === 0 || this.cargando) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error = '';
    this.cargando = true;
    forkJoin(tramitesAPagar.map((item) => this.solicitudes.pagarSimulado(item.solicitud.id, item.monto)))
      .subscribe({
        next: () => {
          this.cargando = false;
          this.pagoCompletado = true;
        },
        error: () => {
          this.cargando = false;
          this.error = 'No pudimos registrar el pago. Intenta nuevamente.';
        },
      });
  }
}
