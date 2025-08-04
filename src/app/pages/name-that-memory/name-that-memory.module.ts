import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { NameThatMemoryPageRoutingModule } from './name-that-memory-routing.module';
import { NameThatMemoryPage, FeedbackModalComponent } from './name-that-memory.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    NameThatMemoryPageRoutingModule
  ],
  declarations: [NameThatMemoryPage, FeedbackModalComponent]
})
export class NameThatMemoryPageModule {}



