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
import { formatOrb as formatOrbFn } from 'src/app/utils/horo-math/horo-math';
import {
  calculateMutualReceptions,
  calculateReceptions,
  DignityKind,
  MutualReception,
  Reception,
} from 'src/app/utils/reception/reception';
import { TermSystem } from 'src/app/type/enum/term-system';

@Component({
  selector: 'app-reception',
  templateUrl: './reception.component.html',
  styleUrls: ['./reception.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCol, IonItem, IonLabel, IonList, IonNote, IonRow],
})
export class ReceptionComponent implements OnInit, OnChanges {
  @Input() horoscopeData: Horoscope | ReturnHoroscope | null = null;
  @Input() termSystem: TermSystem = TermSystem.Ptolemy;
  receptions: Reception[] = [];
  mutualReceptions: MutualReception[] = [];
  private initialized = false;

  constructor(public config: Horoconfig) {}

  ngOnInit(): void {
    this.refresh();
    this.initialized = true;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.initialized && (changes['horoscopeData'] || changes['termSystem'])) {
      this.refresh();
    }
  }

  dignityLabel(k: DignityKind): string {
    return DignityKind.label(k);
  }

  formatOrb = formatOrbFn;

  private refresh(): void {
    if (!this.horoscopeData) {
      this.receptions = [];
      this.mutualReceptions = [];
      return;
    }
    this.receptions = calculateReceptions(this.horoscopeData, this.termSystem);
    this.mutualReceptions = calculateMutualReceptions(this.horoscopeData, this.termSystem);
  }
}
