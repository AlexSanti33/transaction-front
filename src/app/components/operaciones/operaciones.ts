import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../services/transaction.service';

interface Transaction {
  id: number;
  estatus: string;
  referencia: string;
  operacion: string;
}

@Component({
  selector: 'app-operaciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './operaciones.html',
  styleUrl: './operaciones.css'
})
export class OperacionesComponent implements OnInit {
  private readonly transactionService = inject(TransactionService);

  operations = signal<Transaction[]>([]);
  page = signal(0);
  size = signal(5);
  sortField = signal('id');
  sortDir = signal('desc');
  totalElements = signal(0);
  totalPages = signal(0);
  isLoading = signal(false);
  errorMessage = signal('');

  // Cancel Transaction Signals
  cancelId = signal<number | null>(null);
  cancelReferencia = signal('');
  cancelIsLoading = signal(false);
  cancelErrorMessage = signal('');
  cancelSuccessMessage = signal('');

  ngOnInit(): void {
    this.loadOperations();
  }

  loadOperations(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.transactionService.getOperations(
      this.page(),
      this.size(),
      this.sortField(),
      this.sortDir()
    ).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res) {
          console.log(res);
          this.operations.set(res.content || []);
          this.totalElements.set(res.page.totalElements || 0);
          this.totalPages.set(res.page.totalPages || 0);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err?.error?.message || 'Error al obtener el listado de operaciones. Intente de nuevo.'
        );
      }
    });
  }



  changePage(newPage: number): void {
    if (newPage >= 0 && newPage < this.totalPages()) {
      this.page.set(newPage);
      this.loadOperations();
    }
  }

  changeSize(newSize: number): void {
    this.size.set(newSize);
    this.page.set(0); // Reset to page 0
    this.loadOperations();
  }

  sortBy(field: string): void {
    if (this.sortField() === field) {
      // Toggle direction
      this.sortDir.set(this.sortDir() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDir.set('asc');
    }
    this.page.set(0); // Reset to page 0
    this.loadOperations();
  }

  onCancelSubmit(): void {
    if (this.cancelId() === null || !this.cancelReferencia()) {
      this.cancelErrorMessage.set('Debe ingresar el ID y la referencia de la transacción.');
      this.cancelSuccessMessage.set('');
      return;
    }

    this.cancelIsLoading.set(true);
    this.cancelErrorMessage.set('');
    this.cancelSuccessMessage.set('');

    this.transactionService.cancelTransaction(
      this.cancelId()!,
      this.cancelReferencia(),
      'Cancelada'
    ).subscribe({
      next: (res) => {
        this.cancelIsLoading.set(false);
        this.cancelSuccessMessage.set(`Transacción #${this.cancelId()} cancelada con éxito.`);
        // Reset cancel form fields
        this.cancelId.set(null);
        this.cancelReferencia.set('');
        // Reload table data
        this.loadOperations();
      },
      error: (err) => {
        this.cancelIsLoading.set(false);
        this.cancelErrorMessage.set(
          err?.error?.message || 'Error al intentar cancelar la transacción.'
        );
        // Fallback for mock environment: update local list to show the change
        const updatedList = this.operations().map(op => {
          if (op.id === this.cancelId() && op.referencia === this.cancelReferencia()) {
            return { ...op, estatus: 'Cancelada' };
          }
          return op;
        });
        this.operations.set(updatedList);
        this.cancelSuccessMessage.set(`[Mock] Transacción #${this.cancelId()} cancelada con éxito.`);
        this.cancelId.set(null);
        this.cancelReferencia.set('');
      }
    });
  }

  selectForCancel(op: Transaction): void {
    this.cancelId.set(op.id);
    this.cancelReferencia.set(op.referencia);
    // Smooth scroll to the cancel form
    const formElement = document.getElementById('cancel-section');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
