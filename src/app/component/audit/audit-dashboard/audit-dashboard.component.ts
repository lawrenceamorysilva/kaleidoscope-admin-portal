
import { Component, OnInit } from '@angular/core';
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

  // Load audit records for a selected sync run
  viewRun(runId: number): void {
    this.selectedRunId = runId;
    this.runAudits = [];
    this.runAuditsError = '';
    this.loadingRunAudits = true;


    this.auditService.getRunAudits(runId).subscribe({
      next: (response) => {
        this.runDetails = response.sync_run;
        this.runAudits = response.audits?.data || [];
        this.runCurrentPage = response.audits?.current_page || 1;
        this.runLastPage = response.audits?.last_page || 1;
        this.runTotalRecords = response.audits?.total || 0;
        this.loadingRunAudits = false;
      },
      error: (error) => {
        console.error('Failed to load sync run audits:', error);
        this.runAuditsError = 'Unable to load audit records for this sync run.';
        this.loadingRunAudits = false;
      },
    });
  }

  // Return to sync history
  backToSyncRuns(): void {
    this.selectedRunId = null;
    this.runAudits = [];
    this.runAuditsError = '';
    this.loadingRunAudits = false;
    this.runDetails = null;
    this.runCurrentPage = 1;
    this.runLastPage = 1;
    this.runTotalRecords = 0;
  }

  // Navigate through the selected sync run's audit records
  changeRunPage(page: number): void {
    if (
      !this.selectedRunId ||
      page < 1 ||
      page > this.runLastPage ||
      this.loadingRunAudits
    ) {
      return;
    }

    this.loadingRunAudits = true;
    this.runAuditsError = '';

    this.auditService.getRunAudits(this.selectedRunId, 20, page).subscribe({
      next: (response) => {
        this.runDetails = response.sync_run;
        this.runAudits = response.audits?.data || [];
        this.runCurrentPage = response.audits?.current_page || 1;
        this.runLastPage = response.audits?.last_page || 1;
        this.runTotalRecords = response.audits?.total || 0;
        this.loadingRunAudits = false;
      },
      error: (error) => {
        console.error('Failed to load sync run audit page:', error);
        this.runAuditsError = 'Unable to load audit records for this sync run.';
        this.loadingRunAudits = false;
      },
    });
  }

}
