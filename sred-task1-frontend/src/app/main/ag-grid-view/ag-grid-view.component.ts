import { Component, OnDestroy } from '@angular/core';
import { FormControl } from '@angular/forms';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import {
  ColDef,
  GridApi,
  IGetRowsParams,
  IDatasource
} from 'ag-grid-community';
import { MainService } from '../main.service';

@Component({
  standalone: false,
  selector: 'app-ag-grid-view',
  templateUrl: './ag-grid-view.component.html',
  styleUrls: ['./ag-grid-view.component.scss'],
})
export class AgGridViewComponent implements OnDestroy {
  private destroy$ = new Subject<void>();

  gridApi!: GridApi;

  collections: any[] = [];
  selectedCollection = 'github_repos';
  activeIntegration = 'github';

  searchFC = new FormControl('');
  limit = 25;
  total = 0;

  columnDefs: ColDef[] = [];
  defaultColDef: ColDef = {
    sortable: true,
    // filter: true,
    resizable: true,
    flex: 1,
    width: 200,  
    minWidth: 120,
    filter:'agTextColumnFilter',
    filterParams: {
      maxNumConditions: 1
    }
  };

  constructor(private mainService: MainService) {
    this.searchFC.valueChanges
      .pipe(debounceTime(400), takeUntil(this.destroy$))
      .subscribe(() => this.refresh());
  }

  ngOnInit() {
    this.mainService.listCollections()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res:any) => {
        this.collections = res.collections || [];
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Called when grid is initialized
  onGridReady(params: any) {
    this.gridApi = params.api;

    this.loadInitialColumns().then(() => {
      this.setInfiniteDatasource();
    });
  }

  // Load first page to determine columns
  async loadInitialColumns() {
    this.mainService.queryCollection({
      collection: this.selectedCollection,
      page: 1,
      limit: this.limit,
      search: this.searchFC.value || '',
    }).subscribe(((res:any) => {
      if(res == null) return;
      this.total = res.total || 0;
  
      this.buildColumnsFromData(res.data || []);
  
      if (this.gridApi) {
        this.gridApi.setGridOption('columnDefs', this.columnDefs);
        this.gridApi.autoSizeAllColumns(false);
      }
    }));

  }

  // Infinite datasource
  setInfiniteDatasource() {
    const datasource: IDatasource = {
      getRows: (params: IGetRowsParams) => {
        console.log('Requesting rows:', params);
        const skip = params.startRow;

        const sort =
          params.sortModel?.length > 0
            ? {
                field: params.sortModel[0].colId,
                direction: params.sortModel[0].sort,
              }
            : null;

        this.mainService.queryCollection({
          collection: this.selectedCollection,
          skip,
          limit: this.limit,
          search: this.searchFC.value || '',
          filters: params.filterModel,
          sort,
        }).subscribe({
          next: (res: any) => {
            const rows = res.data ?? [];
            const totalRows = res.total ?? 0;

            this.total = totalRows;

            const lastRow =
              params.endRow >= totalRows ? totalRows : -1;

            params.successCallback(rows, lastRow);
          },
          error: (err) => {
            console.error('Datasource error:', err);
            params.failCallback();
          }
        });
      },
    };

    this.gridApi.setGridOption('datasource', datasource);
  }

  refresh() {
    if (!this.gridApi) return;
    this.gridApi.purgeInfiniteCache();
  }

  onCollectionChange() {
    this.loadInitialColumns().then(() => {
      this.setInfiniteDatasource();
      this.refresh();
    });
  }

  onPageSizeChanged() {
    if (!this.gridApi) return;

    this.gridApi.setGridOption('cacheBlockSize', this.limit);
    this.gridApi.setGridOption('paginationPageSize', this.limit);
    this.gridApi.refreshInfiniteCache();
  }

  buildColumnsFromData(data: any[]) {
    if (!data || data.length === 0) {
      this.columnDefs = [{ field: 'nodata', valueGetter: () => 'No Data' }];
      return;
    }

    const keys = new Set<string>();

    data.slice(0, 10).forEach((item) => {
      Object.keys(flatten(item)).forEach((k) => keys.add(k));
    });

    this.columnDefs = Array.from(keys).map((key) => ({
      field: key,
      sortable: true,
      // filter: true,
      resizable: true,
      filter:'agTextColumnFilter',
      filterParams: {
        maxNumConditions: 1, 
      }
    }));
  }
}

// Flatten nested JSON objects
function flatten(obj: any, prefix = '', out: any = {}) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, key, out);
    } else {
      out[key] = v;
    }
  }
  return out;
}
