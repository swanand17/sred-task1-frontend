import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MainComponent } from './main.component';
import { AngularMaterialModule } from '../angular-material/angular-material.module';
import { RouterModule } from '@angular/router';



@NgModule({
  declarations: [MainComponent],
  imports: [
    CommonModule,
    AngularMaterialModule,
     RouterModule.forChild([
      { path: '', component: MainComponent }
    ])
  ],
})
export class MainModule { }
