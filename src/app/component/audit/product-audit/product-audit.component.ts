
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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

  currentPage = 0;
  lastPage = 1;
  perPage = 20;
  totalRecords = 0;

  loading = false;
  searched = false;
  errorMessage = '';

  private scrollObserver?: IntersectionObserver;

  constructor(
    private auditService: AuditService,
    private route: ActivatedRoute
  ) {}

  @ViewChild('auditScrollTrigger')
  set auditScrollTrigger(element: ElementRef<HTMLDivElement> | undefined) {
    this.scrollObserver?.disconnect();
    this.scrollObserver = undefined;

    if (!element || typeof IntersectionObserver === 'undefined') {
      return;
    }

    this.scrollObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some(entry => entry.isIntersecting)) {
          this.loadMoreAudits();
        }
      },
      {
        root: null,
        rootMargin: '300px 0px',
        threshold: 0,
      }
    );

    this.scrollObserver.observe(element.nativeElement);
  }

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

    this.product = null;
    this.audits = [];
    this.currentPage = 0;
    this.lastPage = 1;
    this.totalRecords = 0;

    this.loadAudits(searchSku, 1, false);
  }

  loadAudits(
    sku: string,
    page: number = 1,
    append: boolean = false
  ): void {
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.searched = true;

    this.auditService.getProductAudits(
      sku,
      this.perPage,
      page
    ).subscribe({
      next: (response) => {
        const pagination = response.audits || {};
        const newRecords = pagination.data || [];

        this.product = response.product || null;

        if (append) {
          this.audits = [...this.audits, ...newRecords];
        } else {
          this.audits = newRecords;
        }

        this.currentPage = pagination.current_page || page;
        this.lastPage = pagination.last_page || 1;
        this.totalRecords = pagination.total || 0;

        this.loading = false;
      },
      error: (error) => {
        console.error('Failed to load product audits:', error);

        if (!append) {
          this.product = null;
          this.audits = [];
          this.totalRecords = 0;
          this.currentPage = 0;
          this.lastPage = 1;
        }

        this.errorMessage =
          error.status === 404
            ? 'Product not found or it is not an approved dropship product.'
            : 'Unable to retrieve product audit history. Please try again.';

        this.loading = false;
      },
    });
  }

  loadMoreAudits(): void {
    if (
      !this.product ||
      this.loading ||
      this.currentPage >= this.lastPage
    ) {
      return;
    }

    const nextPage = this.currentPage + 1;

    this.loadAudits(this.product.sku, nextPage, true);
  }

  clearSearch(): void {
    this.sku = '';
    this.product = null;
    this.audits = [];
    this.currentPage = 0;
    this.lastPage = 1;
    this.totalRecords = 0;
    this.searched = false;
    this.errorMessage = '';
  }
}
