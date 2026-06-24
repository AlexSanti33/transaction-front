import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TransactionService } from '../../services/transaction.service';
import CryptoJS from 'crypto-js';

@Component({
  selector: 'app-registrar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registrar.html',
  styleUrl: './registrar.css'
})
export class RegistrarComponent {
  private readonly transactionService = inject(TransactionService);
  private readonly router = inject(Router);

  // Form Fields
  operacion = signal('');
  importe = signal<number | null>(null);
  cliente = signal('');
  secreto = signal('');

  // Status & Feedback
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  // AES 256 Secret Key (Used to encrypt the 'secreto' field)
  private readonly AES_KEY = 'SoaintSecretKeyAES256Encrypt';

  onSubmit(): void {
    if (!this.operacion() || this.importe() === null || !this.cliente() || !this.secreto()) {
      this.errorMessage.set('Todos los campos son requeridos.');
      this.successMessage.set('');
      return;
    }

    if (this.importe()! < 0) {
      this.errorMessage.set('El importe no puede ser negativo.');
      this.successMessage.set('');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    // Encrypt the "secreto" field with AES-256
    let encryptedSecreto = '';
    try {
      encryptedSecreto = CryptoJS.AES.encrypt(this.secreto(), this.AES_KEY).toString();
    } catch (e) {
      this.isLoading.set(false);
      this.errorMessage.set('Error al encriptar el campo secreto.');
      return;
    }

    this.transactionService.registrarOperacion(
      this.operacion(),
      this.importe()!,
      this.cliente(),
      encryptedSecreto
    ).subscribe({
      next: (res) => {
        console.log(res);
        this.isLoading.set(false);
        this.successMessage.set('¡Operación registrada con éxito!');
        // Reset form
        this.operacion.set('');
        this.importe.set(null);
        this.cliente.set('');
        this.secreto.set('');
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          "Error al registrar la operación: " + JSON.stringify(err?.error?.errores) || 'Error al registrar la operación. Intente nuevamente.'
        );
      }
    });
  }
}
