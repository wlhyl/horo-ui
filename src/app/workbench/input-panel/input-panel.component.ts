import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonCheckbox,
  IonIcon,
  IonInput,
  IonLabel,
  IonNote,
  IonRadio,
  IonRadioGroup,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronDown, chevronUp } from 'ionicons/icons';
import { DateRequest, HoroRequest, ProcessRequest } from 'src/app/type/interface/request-data';
import { PlanetName } from 'src/app/type/enum/planet';
import { Horoconfig } from 'src/app/services/config/horo-config.service';
import { HoroCommonModule } from 'src/app/horo-common/horo-common.module';
import { ProcessName } from 'src/app/process/enum/process';
import { DirectionMethod } from 'src/app/process/enum/direction-method';
import { ArcToDateMethod } from 'src/app/process/enum/arc-to-date-method';
import { ProfectionArcToDateMethod } from 'src/app/process/enum/profection-arc-to-date-method';
import { DailyDirectionMethod } from 'src/app/process/enum/daily-direction-method';
import { SecondaryProgressionMethod } from 'src/app/process/enum/secondary-progression-method';
import { CustomLunarDayProfectionMethod } from 'src/app/process/enum/custom-lunar-day-profection-method';
import { TermSystemSelectComponent } from 'src/app/horo-common/term-system-select/term-system-select.component';
import { NodeDisplaySelectComponent } from 'src/app/horo-common/node-display-select/node-display-select.component';
import { ChartType } from '../window-manager/window-state';
import { isInChineseDST } from 'src/app/utils/dst/dst';

@Component({
  selector: 'app-input-panel',
  templateUrl: './input-panel.component.html',
  styleUrls: ['./input-panel.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    IonCheckbox,
    IonIcon,
    IonInput,
    IonLabel,
    IonNote,
    IonRadio,
    IonRadioGroup,
    IonSelect,
    IonSelectOption,
    FormsModule,
    HoroCommonModule,
    TermSystemSelectComponent,
    NodeDisplaySelectComponent,
  ],
})
export class InputPanelComponent {
  @Input() horoData!: HoroRequest;
  @Input() eventData!: HoroRequest;
  @Input() processData!: ProcessRequest;
  // 衍生盘的基准行星
  @Input() derivedPlanetName!: PlanetName;

  @Output() horoDataChange = new EventEmitter<HoroRequest>();
  @Output() eventDataChange = new EventEmitter<HoroRequest>();
  @Output() processDataChange = new EventEmitter<ProcessRequest>();
  @Output() derivedPlanetNameChange = new EventEmitter<PlanetName>();
  @Output() openChart = new EventEmitter<ChartType>();

  readonly chartType = ChartType;
  readonly processNameEnum = ProcessName;

  readonly houses: ReadonlyArray<string> = this.config.houses;

  readonly processOptions = [
    ProcessName.Profection,
    ProcessName.MedievalProfection,
    ProcessName.CustomMonthProfection,
    ProcessName.CustomDayProfection,
    ProcessName.CustomLunarDayProfection,
    ProcessName.Transit,
    ProcessName.Firdaria,
    ProcessName.SolarReturn,
    ProcessName.LunarReturn,
    ProcessName.DailyReturn,
    ProcessName.SolarcomparNative,
    ProcessName.NativecomparSolar,
    ProcessName.LunarcomparNative,
    ProcessName.NativecomparLunar,
    ProcessName.DailycomparNative,
    ProcessName.NativecomparDaily,
    ProcessName.Direction,
    ProcessName.DailyDirection,
    ProcessName.SolarArc,
    ProcessName.SolarArcComparNative,
    ProcessName.QuadrantProcess,
    ProcessName.SecondaryProgression,
    ProcessName.SecondaryProgressionComparNative,
  ].map((process_name) => ({
    text: ProcessName.name(process_name),
    value: process_name,
  }));

  readonly secondaryProgressionMethodOptions = Object.values(SecondaryProgressionMethod)
    .filter((v): v is SecondaryProgressionMethod => typeof v === 'string')
    .map((method) => ({ text: SecondaryProgressionMethod.name(method), value: method }));

  readonly directionMethodOptions = Object.values(DirectionMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: DirectionMethod.name(method),
      value: method,
    }));

  readonly arcToDateMethodOptions = Object.values(ArcToDateMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: ArcToDateMethod.name(method),
      value: method,
    }));

  readonly dailyDirectionMethodOptions = Object.values(DailyDirectionMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: DailyDirectionMethod.name(method),
      value: method,
    }));

  readonly profectionArcToDateMethodOptions = Object.values(ProfectionArcToDateMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: ProfectionArcToDateMethod.name(method),
      value: method,
    }));

  readonly customLunarDayProfectionMethodOptions = Object.values(CustomLunarDayProfectionMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: CustomLunarDayProfectionMethod.name(method),
      value: method,
    }));

  readonly chartButtons: { type: ChartType; label: string; group: string }[] = [
    { type: ChartType.Native, label: '本命盘', group: '基础' },
    { type: ChartType.Event, label: '天象盘', group: '基础' },
    { type: ChartType.Derived, label: '衍生盘', group: '基础' },
    { type: ChartType.Direction, label: '主向推运', group: '推运' },
    { type: ChartType.DailyDirection, label: '每日回归方向弧', group: '推运' },
    { type: ChartType.SolarArc, label: '太阳弧', group: '推运' },
    { type: ChartType.ProgressedPosition, label: '主向推进位置', group: '推运' },
    { type: ChartType.MedievalProfection, label: '中世纪小限', group: '推运' },
    { type: ChartType.CustomMonthProfection, label: '自定义月小限', group: '推运' },
    { type: ChartType.CustomDayProfection, label: '自定义日小限', group: '推运' },
    { type: ChartType.CustomLunarDayProfection, label: '自定义月返日小限', group: '推运' },
    { type: ChartType.Transit, label: '行运', group: '推运' },
    { type: ChartType.Promittor, label: '承诺星盘', group: '推运' },
    { type: ChartType.QuadrantProcess, label: '象限推运', group: '推运' },
    { type: ChartType.Profection, label: '小限', group: '推运' },
    { type: ChartType.Firdaria, label: '法达', group: '推运' },
    { type: ChartType.SolarReturn, label: '日返', group: '返照' },
    { type: ChartType.LunarReturn, label: '月返', group: '返照' },
    { type: ChartType.DailyReturn, label: '每日回归', group: '返照' },
    { type: ChartType.SolarcomparNative, label: '日返比本命', group: '比较' },
    { type: ChartType.NativecomparSolar, label: '本命比日返', group: '比较' },
    { type: ChartType.LunarcomparNative, label: '月返比本命', group: '比较' },
    { type: ChartType.NativecomparLunar, label: '本命比月返', group: '比较' },
    { type: ChartType.DailycomparNative, label: '每日回归比本命', group: '比较' },
    { type: ChartType.NativecomparDaily, label: '本命比每日回归', group: '比较' },
    { type: ChartType.SecondaryProgression, label: '次限推运', group: '推运' },
    { type: ChartType.SecondaryProgressionComparNative, label: '次限比本命', group: '比较' },
    { type: ChartType.SolarArcComparNative, label: '太阳弧比本命', group: '比较' },
  ];

  readonly chartGroups: string[] = ['基础', '推运', '返照', '比较'];

  showEventInput = false;
  showNativeInput = true;
  showProcessInput = true;
  showDerivedInput = false;

  // 衍生盘可选的基准行星：七颗传统行星
  readonly derivedPlanets: ReadonlyArray<PlanetName> = [
    PlanetName.Sun,
    PlanetName.Moon,
    PlanetName.Mercury,
    PlanetName.Venus,
    PlanetName.Mars,
    PlanetName.Jupiter,
    PlanetName.Saturn,
  ];

  constructor(public config: Horoconfig, private alertController: AlertController) {
    addIcons({ chevronDown, chevronUp });
  }

  onHoroDataChange(): void {
    this.horoDataChange.emit(this.horoData);
  }

  onEventDataChange(): void {
    this.eventDataChange.emit(this.eventData);
  }

  onProcessDataChange(): void {
    this.processDataChange.emit(this.processData);
  }

  onDerivedPlanetNameChange(): void {
    this.derivedPlanetNameChange.emit(this.derivedPlanetName);
  }

  async onNativeDateChange(): Promise<void> {
    await this.checkDST(this.horoData.date, '');
  }

  async onEventDateChange(): Promise<void> {
    await this.checkDST(this.eventData.date, '天象时间：');
  }

  private async checkDST(date: DateRequest, label: string): Promise<void> {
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
      message: `${label}${date.year}年${date.month}月${date.day}日处于中国夏令时实施期间，请确认是否需要勾选夏令时。`,
      buttons: ['确定'],
    });
    await alert.present();
  }

  onOpenChart(type: ChartType): void {
    this.openChart.emit(type);
  }

  onArchiveSelected(horoData: HoroRequest): void {
    this.horoData = horoData;
    this.horoDataChange.emit(this.horoData);
  }

  get processName(): string {
    return ProcessName.name(this.processData.process_name);
  }
}
