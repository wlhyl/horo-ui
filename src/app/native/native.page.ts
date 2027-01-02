import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonLabel,
  IonRadio,
  IonRadioGroup,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ViewWillEnter,
} from '@ionic/angular';
import { HoroCommonModule } from '../horo-common/horo-common.module';
import { TermSystemSelectComponent } from '../horo-common/term-system-select/term-system-select.component';
import { NodeDisplaySelectComponent } from '../horo-common/node-display-select/node-display-select.component';
import { HoroStorageService } from '../services/horostorage/horostorage.service';
import { HistoricalTimePlaceSelectorComponent, HistoricalTimePlace } from '../horo-common/historical-time-place-selector/historical-time-place-selector.component';
import { Horoconfig } from '../services/config/horo-config.service';
import { Title } from '@angular/platform-browser';
import { Path, Mode } from './enum';
import { HoroRequest } from '../type/interface/request-data';
import { PlanetName } from '../type/enum/planet';
import { isInChineseDST } from '../utils/dst/dst';
import { addIcons } from 'ionicons';
import { bookOutline } from 'ionicons/icons';

@Component({
  selector: 'app-native',
  templateUrl: './native.page.html',
  styleUrls: ['./native.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonBackButton, IonButton, IonButtons, IonCheckbox, IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonInput, IonLabel, IonRadio, IonRadioGroup, IonRow, IonSelect, IonSelectOption, IonTitle, IonToolbar, FormsModule, HoroCommonModule, RouterLink, TermSystemSelectComponent, NodeDisplaySelectComponent, HistoricalTimePlaceSelectorComponent],
})
export class NativePage implements OnInit, ViewWillEnter {
  readonly houses: ReadonlyArray<string> = this.config.houses;
  horoData: HoroRequest = {
    id: 0,
    name: '',
    sex: true,
    date: {
      year: 2000,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      tz: 8,
      st: false,
    },
    geo_name: '',
    geo: {
      long: 0,
      lat: 0,
    },
    house: '',
  };

  path = Path;
  modeEnum = Mode;
  mode = Mode.Native;
  title: string;

  // 衍生盘的基准行星（仅 Derived 模式使用）
  derivedPlanetName: PlanetName = PlanetName.Sun;

  // 衍生盘可选的基准行星：七颗传统行星
  readonly planets: ReadonlyArray<PlanetName> = [
    PlanetName.Sun,
    PlanetName.Moon,
    PlanetName.Mercury,
    PlanetName.Venus,
    PlanetName.Mars,
    PlanetName.Jupiter,
    PlanetName.Saturn,
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private storage: HoroStorageService,
    public config: Horoconfig,
    private titleService: Title,
    private alertController: AlertController,
  ) {
    addIcons({ bookOutline });
    this.mode = this.route.snapshot.data?.['mode'] || Mode.Native;
    this.title =
      this.mode === Mode.Event
        ? '天象盘'
        : this.mode === Mode.Derived
          ? '衍生盘'
          : '本命星盘';
  }

  ngOnInit() {
    this.titleService.setTitle(this.title);
  }

  ionViewWillEnter(): void {
    if (this.mode === Mode.Event) {
      this.horoData = structuredClone(this.storage.eventData);
    } else {
      this.horoData = structuredClone(this.storage.horoData);
    }
    if (this.mode === Mode.Derived) {
      this.derivedPlanetName = this.storage.derivedPlanetName;
    }
  }

  getHoro() {
    if (this.mode === Mode.Event) {
      this.storage.eventData = structuredClone(this.horoData);
    } else {
      this.storage.horoData = structuredClone(this.horoData);
    }
    if (this.mode === Mode.Derived) {
      this.storage.derivedPlanetName = this.derivedPlanetName;
    }
    this.router.navigate(['./image'], { relativeTo: this.route });
  }

  async onDateChange(): Promise<void> {
    const date = this.horoData.date;
    if (date.tz !== 8) return;
    if (!isInChineseDST({
      year: date.year,
      month: date.month,
      day: date.day,
      hour: date.hour,
      minute: date.minute,
    })) return;
    const alert = await this.alertController.create({
      header: '夏令时提示',
      message: `${date.year}年${date.month}月${date.day}日处于中国夏令时实施期间，请确认是否需要勾选夏令时。`,
      buttons: ['确定'],
    });
    await alert.present();
  }

  onArchiveSelected(horoData: HoroRequest): void {
    this.horoData = horoData;
  }

  // 使用古代星盘记录的时间、地点回填表单（名称、性别、宫位系统保持不变）
  onHistoricalTimePlaceSelected(timePlace: HistoricalTimePlace): void {
    this.horoData.date = timePlace.date;
    this.horoData.geo_name = timePlace.geo_name;
    this.horoData.geo = timePlace.geo;
  }
}
