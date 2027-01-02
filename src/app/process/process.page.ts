import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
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
  IonInput,
  IonLabel,
  IonModal,
  IonNote,
  IonPicker,
  IonPickerColumn,
  IonPickerColumnOption,
  IonRadio,
  IonRadioGroup,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { HoroStorageService } from '../services/horostorage/horostorage.service';
import { ProcessName } from './enum/process';
import { DirectionMethod } from './enum/direction-method';
import { ArcToDateMethod } from './enum/arc-to-date-method';
import { ProfectionArcToDateMethod } from './enum/profection-arc-to-date-method';
import { DailyDirectionMethod } from './enum/daily-direction-method';
import { SecondaryProgressionMethod } from './enum/secondary-progression-method';
import { CustomLunarDayProfectionMethod } from './enum/custom-lunar-day-profection-method';
import { ActivatedRoute, Router } from '@angular/router';
import { Horoconfig } from '../services/config/horo-config.service';
import { Title } from '@angular/platform-browser';
import { HoroRequest, ProcessRequest } from '../type/interface/request-data';
import { HoroCommonModule } from '../horo-common/horo-common.module';
import { TermSystemSelectComponent } from '../horo-common/term-system-select/term-system-select.component';
import { NodeDisplaySelectComponent } from '../horo-common/node-display-select/node-display-select.component';
import { HistoricalTimePlaceSelectorComponent, HistoricalTimePlace } from '../horo-common/historical-time-place-selector/historical-time-place-selector.component';
import { isInChineseDST } from '../utils/dst/dst';

@Component({
  selector: 'app-process',
  templateUrl: './process.page.html',
  styleUrls: ['./process.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonBackButton, IonButton, IonButtons, IonCheckbox, IonCol, IonContent, IonGrid, IonHeader, IonInput, IonLabel, IonModal, IonNote, IonPicker, IonPickerColumn, IonPickerColumnOption, IonRadio, IonRadioGroup, IonRow, IonSelect, IonSelectOption, IonTitle, IonToolbar, FormsModule, HoroCommonModule, TermSystemSelectComponent, NodeDisplaySelectComponent, HistoricalTimePlaceSelectorComponent],
})
export class ProcessPage implements OnInit {
  readonly houses: Array<string> = this.config.houses;
  horaData: HoroRequest = structuredClone(this.storage.horoData);
  processData: ProcessRequest = structuredClone(this.storage.processData);
  title = '推运';

  currentProcess = this.processData.process_name;

  get processName(): string {
    return ProcessName.name(this.currentProcess);
  }

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private storage: HoroStorageService,
    private config: Horoconfig,
    private titleService: Title,
    private alertController: AlertController,
  ) {}

  ngOnInit() {
    this.titleService.setTitle(this.title);
  }

  get processNameEnum(): typeof ProcessName {
    return ProcessName;
  }

  getProcess() {
    this.storage.horoData = structuredClone(this.horaData);
    this.storage.processData = structuredClone(this.processData);
    const path = ProcessName.path(this.processData.process_name);
    this.router.navigate([path], {
      relativeTo: this.route,
    });
  }

  async onNativeDateChange(): Promise<void> {
    const date = this.horaData.date;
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

  processOptions = [
    ProcessName.Firdaria,
    ProcessName.Profection,
    ProcessName.MedievalProfection,
    ProcessName.CustomMonthProfection,
    ProcessName.CustomDayProfection,
    ProcessName.CustomLunarDayProfection,
    ProcessName.Direction,
    ProcessName.DailyDirection,
    ProcessName.SolarArc,
    ProcessName.ProgressedPosition,
    ProcessName.SolarArcComparNative,
    ProcessName.QuadrantProcess,
    ProcessName.Transit,
    ProcessName.SolarReturn,
    ProcessName.LunarReturn,
    ProcessName.DailyReturn,
    ProcessName.SolarcomparNative,
    ProcessName.NativecomparSolar,
    ProcessName.LunarcomparNative,
    ProcessName.NativecomparLunar,
    ProcessName.DailycomparNative,
    ProcessName.NativecomparDaily,
    ProcessName.SecondaryProgression,
    ProcessName.SecondaryProgressionComparNative,
  ].map((process_name) => {
    return {
      text: ProcessName.name(process_name),
      value: process_name,
    };
  });

  secondaryProgressionMethodOptions = Object.values(SecondaryProgressionMethod)
    .filter((v): v is SecondaryProgressionMethod => typeof v === 'string')
    .map((method) => ({
    text: SecondaryProgressionMethod.name(method),
    value: method,
  }));

  directionMethodOptions = Object.values(DirectionMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: DirectionMethod.name(method),
      value: method,
    }));

  arcToDateMethodOptions = Object.values(ArcToDateMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: ArcToDateMethod.name(method),
      value: method,
    }));

  dailyDirectionMethodOptions = Object.values(DailyDirectionMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: DailyDirectionMethod.name(method),
      value: method,
    }));

  profectionArcToDateMethodOptions = Object.values(ProfectionArcToDateMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: ProfectionArcToDateMethod.name(method),
      value: method,
    }));

  customLunarDayProfectionMethodOptions = Object.values(CustomLunarDayProfectionMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: CustomLunarDayProfectionMethod.name(method),
      value: method,
    }));

  onIonChange(event: CustomEvent) {
    this.currentProcess = event.detail.value;
  }

  onDidDismiss(event: CustomEvent) {
    if (event.detail.data === null) {
      this.currentProcess = this.processData.process_name;
    } else {
      this.processData = {
        ...this.processData,
        process_name: event.detail.data,
      };
    }
  }

  onArchiveSelected(horoData: HoroRequest): void {
    this.horaData = horoData;
  }

  // 使用古代星盘记录的时间、地点回填出生数据（名称、性别、宫位系统保持不变）
  onHistoricalTimePlaceSelected(timePlace: HistoricalTimePlace): void {
    this.horaData.date = timePlace.date;
    this.horaData.geo_name = timePlace.geo_name;
    this.horaData.geo = timePlace.geo;
  }
}
