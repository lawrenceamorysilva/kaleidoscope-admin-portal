
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuditService } from '@app/services/audit.service';

@Component({
  selector: 'app-product-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product-audit.component.html',
  styleUrls: ['./product-audit.component.scss'],
})
export class ProductAuditComponent implements OnInit {

  sku = '';

  product: any = null;
  audits: any[] = [];

  currentPage = 1;
  lastPage = 1;
  perPage = 20;
  totalRecords = 0;

  loading = false;
  searched = false;
  errorMessage = '';

  constructor(
    private auditService: AuditService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const selectedSku = params.get('sku');

      if (selectedSku) {
        this.sku = selectedSku;
        this.searchProduct();
      }
    });
  }

  searchProduct(): void {
    const searchSku = this.sku.trim();

    if (!searchSku) {
      this.errorMessage = 'Please enter a SKU.';
      return;
    }

    this.currentPage = 1;
    this.loadAudits(searchSku);
  }

  loadAudits(sku: string, page: number = 1): void {
    this.loading = true;
    this.errorMessage = '';
    this.searched = true;

    this.auditService.getProductAudits(
      sku,
      this.perPage,
      page
    ).subscribe({
      next: (response) => {
        this.product = response.product || null;

        const pagination = response.audits || {};

        this.audits = pagination.data || [];
        this.currentPage = pagination.current_page || 1;
        this.lastPage = pagination.last_page || 1;
        this.totalRecords = pagination.total || 0;

        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load product audits:', error);

        this.product = null;
        this.audits = [];
        this.totalRecords = 0;

        this.errorMessage =
          error.status === 404
            ? 'Product not found or it is not an approved dropship product.'
            : 'Unable to retrieve product audit history. Please try again.';

        this.loading = false;
      },
    });
  }

  changePage(page: number): void {
    if (
      page < 1 ||
      page > this.lastPage ||
      this.loading ||
      !this.product
    ) {
      return;
    }

    this.loadAudits(this.product.sku, page);
  }

  clearSearch(): void {
    this.sku = '';
    this.product = null;
    this.audits = [];
    this.currentPage = 1;
    this.lastPage = 1;
    this.totalRecords = 0;
    this.searched = false;
    this.errorMessage = '';
  }
}
