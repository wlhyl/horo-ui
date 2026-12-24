import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonSelect, IonSelectOption } from '@ionic/angular';
import { HoroStorageService } from 'src/app/services/horostorage/horostorage.service';
import { TermSystem } from 'src/app/type/enum/term-system';

@Component({
  selector: 'app-term-system-select',
  template: `
    <ion-select [(ngModel)]="termSystem" [disabled]="disabled" okText="确定" cancelText="取消">
      @for (option of termSystemOptions; track option.value) {
      <ion-select-option [value]="option.value">{{ option.text }}</ion-select-option>
      }
    </ion-select>
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonSelect, IonSelectOption, FormsModule],
  // 与使用方页面约定一致：去掉 ion-select 默认 44px 行高
  styles: ['ion-select { min-height: inherit; }'],
})
export class TermSystemSelectComponent {
  @Input() disabled = false;

  readonly termSystemOptions = TermSystem.options();

  constructor(private storage: HoroStorageService) {}

  get termSystem(): TermSystem {
    return this.storage.termSystem;
  }

  set termSystem(system: TermSystem) {
    this.storage.termSystem = system;
  }
}
