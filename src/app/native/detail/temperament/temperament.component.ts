import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ChangeDetectionStrategy
} from '@angular/core';
import { NgStyle } from '@angular/common';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCheckbox,
  IonCol,
  IonRow,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { Horoscope, ReturnHoroscope } from 'src/app/type/interface/response-data';
import { Horoconfig } from 'src/app/services/config/horo-config.service';
import { PlanetName } from 'src/app/type/enum/planet';
import { Zodiac } from 'src/app/type/enum/zodiac';
import {
  calculateTemperamentContributors,
  calculateTemperamentSummary,
  createContributor,
  GATHERABLE_PLANETS,
  getContributorQualities,
  ContributorKind,
  Quality,
  TemperamentContributor,
  TemperamentSummary,
} from 'src/app/utils/temperament/temperament';
import { TermSystem } from 'src/app/type/enum/term-system';

@Component({
  selector: 'app-temperament',
  templateUrl: './temperament.component.html',
  styleUrls: ['./temperament.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCheckbox, IonCol, IonRow, IonSelect, IonSelectOption, NgStyle],
})
export class TemperamentComponent implements OnInit, OnChanges {
  @Input() horoscopeData: Horoscope | ReturnHoroscope | null = null;
  @Input() termSystem: TermSystem = TermSystem.Ptolemy;

  temperamentContributors: TemperamentContributor[] = [];
  temperamentError = '';
  qualityKeys: Quality[] = [Quality.Hot, Quality.Cold, Quality.Dry, Quality.Wet];

  selectedNewPlanet: PlanetName | null = null;
  selectedNewSign: Zodiac | null = null;
  zodiacValues = Object.values(Zodiac).filter(
    (v) => typeof v === 'number',
  ) as Zodiac[];

  private initialized = false;

  constructor(
    public config: Horoconfig,
  ) {}

  contributorLabel(c: TemperamentContributor): string {
    return c.kind === ContributorKind.Planet
      ? this.config.planetFontString(c.name as PlanetName)
      : this.config.zodiacFontString(c.name as Zodiac);
  }

  contributorFontFamily(c: TemperamentContributor): string {
    return c.kind === ContributorKind.Planet
      ? this.config.planetFontFamily(c.name as PlanetName)
      : this.config.zodiacFontFamily();
  }

  ngOnInit(): void {
    this.refresh();
    this.initialized = true;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.initialized && (changes['horoscopeData'] || changes['termSystem'])) {
      this.refresh();
    }
  }

  refresh(): void {
    if (!this.horoscopeData) {
      this.temperamentContributors = [];
      this.temperamentError = '';
      return;
    }
    const result = calculateTemperamentContributors(this.horoscopeData, this.termSystem);
    if (!result.ok) {
      this.temperamentError = result.error;
      this.temperamentContributors = [];
      return;
    }
    this.temperamentError = '';
    this.temperamentContributors = result.value.map((c: TemperamentContributor) => ({ ...c }));
  }

  get temperamentSummary(): TemperamentSummary {
    return calculateTemperamentSummary(this.temperamentContributors);
  }

  get humorDisplay(): {
    key: string;
    label: string;
    desc: string;
    score: number;
    percent: number;
  }[] {
    const s = this.temperamentSummary;
    return [
      {
        key: 'sanguine',
        label: '多血质',
        desc: '热情、活泼、乐观、善交际',
        score: s.sanguine,
        percent: s.percentages.sanguine,
      },
      {
        key: 'phlegmatic',
        label: '粘液质',
        desc: '冷静、稳重、迟缓、忍耐',
        score: s.phlegmatic,
        percent: s.percentages.phlegmatic,
      },
      {
        key: 'choleric',
        label: '胆汁质',
        desc: '急躁、果断、精力充沛',
        score: s.choleric,
        percent: s.percentages.choleric,
      },
      {
        key: 'melancholic',
        label: '抑郁质',
        desc: '敏感、深刻、忧郁、细致',
        score: s.melancholic,
        percent: s.percentages.melancholic,
      },
    ];
  }

  onToggleQuality(c: TemperamentContributor, q: Quality): void {
    c[q] = !c[q];
  }

  isQualitySet(c: TemperamentContributor, q: Quality): boolean {
    return c[q];
  }

  get availablePlanets(): PlanetName[] {
    const existing = new Set(
      this.temperamentContributors
        .filter((c) => c.kind === ContributorKind.Planet)
        .map((c) => c.name as PlanetName),
    );
    return GATHERABLE_PLANETS.filter((p) => !existing.has(p));
  }

  get availableSigns(): Zodiac[] {
    const existing = new Set(
      this.temperamentContributors
        .filter((c) => c.kind === ContributorKind.Sign)
        .map((c) => c.name as Zodiac),
    );
    return this.zodiacValues.filter((s) => !existing.has(s));
  }

  addPlanetContributor(): void {
    if (this.selectedNewPlanet === null || !this.horoscopeData) return;
    const name = this.selectedNewPlanet;
    const qResult = getContributorQualities(
      ContributorKind.Planet,
      name,
      this.horoscopeData,
    );
    if (!qResult.ok) { this.temperamentError = qResult.error; return; }
    this.temperamentError = '';
    this.temperamentContributors.push(
      createContributor(ContributorKind.Planet, name, ['手动添加'], qResult.value),
    );
    this.selectedNewPlanet = null;
  }

  addSignContributor(): void {
    if (this.selectedNewSign === null || !this.horoscopeData) return;
    const name = this.selectedNewSign;
    const qResult = getContributorQualities(
      ContributorKind.Sign,
      name,
      this.horoscopeData,
    );
    if (!qResult.ok) { this.temperamentError = qResult.error; return; }
    this.temperamentError = '';
    this.temperamentContributors.push(
      createContributor(ContributorKind.Sign, name, ['手动添加'], qResult.value),
    );
    this.selectedNewSign = null;
  }

  removeContributor(c: TemperamentContributor): void {
    const idx = this.temperamentContributors.findIndex(
      (item) => item.id === c.id,
    );
    if (idx >= 0) {
      this.temperamentContributors.splice(idx, 1);
    }
  }

  resetTemperament(): void {
    this.refresh();
  }
}
