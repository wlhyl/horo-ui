import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRow,
} from '@ionic/angular';
import { Horoscope, ReturnHoroscope } from 'src/app/type/interface/response-data';
import { Horoconfig } from 'src/app/services/config/horo-config.service';
import { degreeToDMS } from 'src/app/utils/horo-math/horo-math';
import {
  calculateLightCollections,
  LightCollection,
} from 'src/app/utils/light-collection/light-collection';
import { LightRelationKind } from 'src/app/utils/light-translation/light-translation';

@Component({
  selector: 'app-light-collection',
  templateUrl: './light-collection.component.html',
  styleUrls: ['./light-collection.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCol, IonItem, IonLabel, IonList, IonNote, IonRow],
})
export class LightCollectionComponent implements OnInit, OnChanges {
  // 本命/返照/次限盘数据
  @Input() horoscopeData: Horoscope | ReturnHoroscope | null = null;

  collections: LightCollection[] = [];
  private initialized = false;

  constructor(public config: Horoconfig) {}

  ngOnInit(): void {
    this.refresh();
    this.initialized = true;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.initialized) {
      this.refresh();
    }
  }

  formatOrb(degree: number): string {
    const { d, m, s } = degreeToDMS(degree);
    return `${d}°${m.toString().padStart(2, '0')}'${s.toString().padStart(2, '0')}"`;
  }

  // 相位显示符号，映点/反映点显示文字标签（其 aspect_value 恒为 0，符号无意义）
  isAspectKind(kind: LightRelationKind): boolean {
    return kind === LightRelationKind.Aspect;
  }

  kindLabel(kind: LightRelationKind): string {
    return LightRelationKind.label(kind);
  }

  private refresh(): void {
    if (this.horoscopeData) {
      this.collections = calculateLightCollections(this.horoscopeData);
    } else {
      this.collections = [];
    }
  }
}
