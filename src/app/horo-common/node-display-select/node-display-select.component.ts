import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonSelect, IonSelectOption } from '@ionic/angular';
import { HoroStorageService } from 'src/app/services/horostorage/horostorage.service';
import { NodeDisplayMode } from 'src/app/type/enum/node-display-mode';

@Component({
  selector: 'app-node-display-select',
  template: `
    <ion-select [(ngModel)]="nodeDisplayMode" okText="确定" cancelText="取消">
      @for (option of nodeDisplayModeOptions; track option.value) {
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
export class NodeDisplaySelectComponent {
  readonly nodeDisplayModeOptions = NodeDisplayMode.options();

  constructor(private storage: HoroStorageService) {}

  get nodeDisplayMode(): NodeDisplayMode {
    return this.storage.nodeDisplayMode;
  }

  set nodeDisplayMode(mode: NodeDisplayMode) {
    this.storage.nodeDisplayMode = mode;
  }
}
