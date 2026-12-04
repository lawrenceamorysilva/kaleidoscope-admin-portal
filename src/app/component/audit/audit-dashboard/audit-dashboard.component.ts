
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuditService } from '@app/services/audit.service';

@Component({
  selector: 'app-audit-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './audit-dashboard.component.html',
  styleUrls: ['./audit-dashboard.component.scss'],
})
export class AuditDashboardComponent implements OnInit {

  summary: any = null;
  syncRuns: any[] = [];

  loadingSummary = false;
  loadingRuns = false;

  summaryError = '';
  runsError = '';

  // Selected sync run audit details
  selectedRunId: number | null = null;
  runAudits: any[] = [];
  runDetails: any = null;

  runCurrentPage = 1;
  runLastPage = 1;
  runTotalRecords = 0;

  loadingRunAudits = false;
  runAuditsError = '';

  private scrollObserver?: IntersectionObserver;

  // Observe the element at the bottom of the audit table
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
          this.loadMoreRunAudits();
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

  constructor(private auditService: AuditService) {}

  ngOnInit(): void {
    this.loadSummary();
    this.loadSyncRuns();
  }

  loadSummary(): void {
    this.loadingSummary = true;
    this.summaryError = '';

    this.auditService.getSummary().subscribe({
      next: (response) => {
        this.summary = response;
        this.loadingSummary = false;
      },
      error: (error) => {
        console.error('Failed to load audit summary:', error);
        this.summaryError = 'Unable to load audit summary.';
        this.loadingSummary = false;
      },
    });
  }

  loadSyncRuns(): void {
    this.loadingRuns = true;
    this.runsError = '';

    this.auditService.getSyncRuns().subscribe({
      next: (response) => {
        this.syncRuns = response.sync_runs || [];
        this.loadingRuns = false;
      },
      error: (error) => {
        console.error('Failed to load sync history:', error);
        this.runsError = 'Unable to load sync history.';
        this.loadingRuns = false;
      },
    });
  }

  get latestSync(): any {
    return this.summary?.latest_sync || null;
  }

  // Load the first page of audit records
  viewRun(runId: number): void {
    this.selectedRunId = runId;

    this.runAudits = [];
    this.runDetails = null;
    this.runCurrentPage = 0;
    this.runLastPage = 1;
    this.runTotalRecords = 0;

    this.runAuditsError = '';

    this.loadRunAuditPage(1, false);
  }

  // Fetch an audit page
  private loadRunAuditPage(page: number, append: boolean): void {

    if (
      this.selectedRunId === null ||
      this.loadingRunAudits
    ) {
      return;
    }

    this.loadingRunAudits = true;
    this.runAuditsError = '';

    this.auditService.getRunAudits(this.selectedRunId, 20, page).subscribe({
      next: (response) => {

        const pagination = response.audits;
        const newRecords = pagination?.data || [];

        this.runDetails = response.sync_run;

        if (append) {
          this.runAudits = [...this.runAudits, ...newRecords];
        } else {
          this.runAudits = newRecords;
        }

        this.runCurrentPage = pagination?.current_page || page;
        this.runLastPage = pagination?.last_page || 1;
        this.runTotalRecords = pagination?.total || 0;

        this.loadingRunAudits = false;
      },
      error: (error) => {
        console.error('Failed to load sync run audits:', error);

        this.runAuditsError = 'Unable to load audit records for this sync run.';
        this.loadingRunAudits = false;
      },
    });
  }

  // Load the next page when the bottom trigger becomes visible
  loadMoreRunAudits(): void {

    if (
      this.selectedRunId === null ||
      this.loadingRunAudits ||
      this.runCurrentPage >= this.runLastPage
    ) {
      return;
    }

    const nextPage = this.runCurrentPage + 1;

    this.loadRunAuditPage(nextPage, true);
  }

  // Retry a failed request
  retryLoadRunAudits(): void {

    if (this.loadingRunAudits) {
      return;
    }

    if (this.runCurrentPage === 0) {
      this.loadRunAuditPage(1, false);
    } else {
      this.loadMoreRunAudits();
    }
  }

  // Return to sync history
  backToSyncRuns(): void {

    this.scrollObserver?.disconnect();
    this.scrollObserver = undefined;

    this.selectedRunId = null;

    this.runAudits = [];
    this.runAuditsError = '';
    this.loadingRunAudits = false;

    this.runDetails = null;

    this.runCurrentPage = 1;
    this.runLastPage = 1;
    this.runTotalRecords = 0;
  }
}
