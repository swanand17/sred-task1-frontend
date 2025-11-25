import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MainComponent } from './main.component';
import { AngularMaterialModule } from '../angular-material/angular-material.module';
import { RouterModule } from '@angular/router';
import { AgGridModule } from 'ag-grid-angular';
import { PanelComponent } from './panel-component/panel-component.component';
import { AgGridViewComponent } from './ag-grid-view/ag-grid-view.component';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [MainComponent, PanelComponent, AgGridViewComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AngularMaterialModule,
    AgGridModule,
    RouterModule.forChild([
     {
        path: '',
        component: MainComponent,
        children: [
          { path: '', redirectTo: 'panel', pathMatch: 'full' }, // default child
          { path: 'panel', component: PanelComponent },
          { path: 'view', component: AgGridViewComponent },
          { path: '**', redirectTo: 'panel' }
        ]
      }
    ])
  ],
})
export class MainModule { }
