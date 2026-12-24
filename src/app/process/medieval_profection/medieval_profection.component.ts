import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  OnChanges,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  IonAlert,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonInput,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  Platform,
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api/api.service';
import { getApiErrorMessage } from 'src/app/utils/api-error/api-error';
import { Horoconfig } from 'src/app/services/config/horo-config.service';
import { HoroStorageService } from 'src/app/services/horostorage/horostorage.service';
import { HoroCommonModule } from 'src/app/horo-common/horo-common.module';
import { StepUnit } from 'src/app/horo-common/date-time-change/date-time-change.component';
import {
  DateRequest,
  GeoRequest,
  HoroRequest,
  CustomLunarDayProfectionRequest,
  MedievalProfectionRequest,
  ProcessRequest,
  DayProfectionRequest,
  MonthProfectionRequest,
} from 'src/app/type/interface/request-data';
import {
  Direction,
  HoroscopeComparison,
  HoroscopeProfection,
  MedievalProfection,
  Promittor,
  PromittorType,
  Significator,
} from 'src/app/type/interface/response-data';
import { degreeToDMS, zodiacLong } from 'src/app/utils/horo-math/horo-math';
import {
  getAntisciaInfo as getAntisciaInfoUtil,
  getCuspInfo as getCuspInfoUtil,
  getPromittorAspect as getPromittorAspectUtil,
  getPromittorPlanet as getPromittorPlanetUtil,
  getTermInfo as getTermInfoUtil,
  getSignInfo as getSignInfoUtil,
} from 'src/app/utils/promittor/promittor';
import { PlanetName } from 'src/app/type/enum/planet';
import { ProfectionArcToDateMethod } from 'src/app/process/enum/profection-arc-to-date-method';
import { ProfectionMode } from 'src/app/process/enum/profection-mode';
import { CustomLunarDayProfectionMethod } from 'src/app/process/enum/custom-lunar-day-profection-method';
import { TermSystem } from 'src/app/type/enum/term-system';
import { debounceTime, finalize, Subject, takeUntil } from 'rxjs';
import { EW, NS } from 'src/app/horo-common/geo/enum';
import { validateGeo } from 'src/app/utils/geo-validation/geo-validation';
import { DeepReadonly } from 'src/app/type/interface/deep-readonly';
import { StaticCanvas } from 'fabric';
import { drawHorosco } from 'src/app/utils/image/compare';
import { CanvasResizeHelper } from 'src/app/utils/image/canvas-resize-helper';
import { addIcons } from 'ionicons';
import { list, star } from 'ionicons/icons';
import { ActivatedRoute } from '@angular/router';
import {
  ALL_SIGNIFICATORS,
  ALL_CUSP_SIGNIFICATORS,
  formatDate as formatDateUtil,
  formatArc as formatArcUtil,
  getSignificatorDisplayText as getSignificatorDisplayTextUtil,
  getSignificatorDisplayFontClass as getSignificatorDisplayFontClassUtil,
  getSignificatorPlanet as getSignificatorPlanetUtil,
  getSignificatorCusp as getSignificatorCuspUtil,
  checkSignificator as checkSignificatorUtil,
  checkPromittorType as checkPromittorTypeUtil,
  checkPromittorPlanet as checkPromittorPlanetUtil,
} from 'src/app/utils/direction-utils/direction-utils';

type ViewMode = 'chart' | 'table';

@Component({
  selector: 'app-medieval-profection',
  templateUrl: './medieval_profection.component.html',
  styleUrls: ['./medieval_profection.component.scss'],
  standalone: true,
  imports: [IonAlert, IonBackButton, IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonIcon, IonInput, IonLabel, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar, FormsModule, HoroCommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MedievalProfectionComponent
  implements OnInit, OnChanges, AfterViewInit, OnDestroy
{
  @Input() inputHoroData?: HoroRequest;
  @Input() inputProcessData?: ProcessRequest;
  @Input() inputMode?: ProfectionMode;
  @Input() canvasId: string = 'canvas';
  @Input() embedded: boolean = false;

  isAlertOpen = false;
  alertButtons = ['OK'];
  message = '';

  mode: ProfectionMode = ProfectionMode.Medieval;
  viewMode: ViewMode = 'chart';

  // 界系统为组件本地状态，不写入全局存储；初始值取当前全局选择
  termSystem = this.storage.termSystem;

  readonly termSystemOptions = TermSystem.options();

  // workbench 窗口标题变化事件（选中象征星后标题附加象征星）
  @Output() titleChange = new EventEmitter<string>();

  get title(): string {
    if (this.mode === ProfectionMode.CustomDay) return '自定义日小限';
    if (this.mode === ProfectionMode.CustomMonth) return '自定义月小限';
    if (this.mode === ProfectionMode.CustomLunarDay) return '自定义月返日小限';
    return '中世纪小限';
  }

  // 恰好选中一个象征星时标题附加该象征星
  get windowTitle(): string {
    const base = this.title;
    const total =
      this.selectedSignificatorPlanets.length +
      this.selectedSignificatorCusps.length;
    if (total !== 1) return base;
    const text =
      this.selectedSignificatorPlanets.length === 1
        ? this.getSignificatorDisplayText(this.selectedSignificatorPlanets[0])
        : `${this.selectedSignificatorCusps[0]}C`;
    return `${base}-${text}`;
  }

  private emitTitleChange(): void {
    this.titleChange.emit(this.windowTitle);
  }

  horoData: DeepReadonly<HoroRequest> = this.storage.horoData;
  processData: DeepReadonly<ProcessRequest> = this.storage.processData;

  medievalProfectionData: MedievalProfection | null = null;
  isLoading = false;

  // 是否完成初始化（embedded 模式下输入缺失时为 false，阻止模板渲染）
  initialized = false;

  nativeDate: DateRequest = structuredClone(this.horoData.date);
  processDate: DateRequest = structuredClone(this.processData.date);

  private _selectedSignificatorPlanets: PlanetName[] = [
    PlanetName.ASC,
    PlanetName.MC,
    PlanetName.Sun,
    PlanetName.Moon,
    PlanetName.PartOfFortune,
  ];
  private _selectedSignificatorCusps: number[] = [];

  get selectedSignificatorPlanets(): PlanetName[] {
    return this._selectedSignificatorPlanets;
  }
  set selectedSignificatorPlanets(value: PlanetName[]) {
    this._selectedSignificatorPlanets = value;
    this.emitTitleChange();
  }

  get selectedSignificatorCusps(): number[] {
    return this._selectedSignificatorCusps;
  }
  set selectedSignificatorCusps(value: number[]) {
    this._selectedSignificatorCusps = value;
    this.emitTitleChange();
  }
  promittorTypeFilter: PromittorType[] = [];
  selectedPromittorPlanets: PlanetName[] = [];

  allSignificatorPlanets: PlanetName[] = ALL_SIGNIFICATORS;
  allCuspSignificators: number[] = ALL_CUSP_SIGNIFICATORS;

  promittorTypeOptions: { value: PromittorType; text: string }[] =
    PromittorType.values().map((type) => ({
      value: type,
      text: PromittorType.name(type),
    }));

  geoLongD = 0;
  geoLongM = 0;
  geoLongS = 0;
  geoEW = EW.E;

  geoLatD = 0;
  geoLatM = 0;
  geoLatS = 0;
  geoNS = NS.N;

  showGeoInput = false;

  EW = EW;
  NS = NS;

  profectionMode = ProfectionMode;

  house: string = this.horoData.house;

  // 弧转日期换算方式枚举，供模板使用
  ProfectionArcToDateMethod = ProfectionArcToDateMethod;

  // 弧转日期换算方式选项
  arcToDateMethodOptions = Object.values(ProfectionArcToDateMethod)
    .filter((v) => typeof v === 'string')
    .map((method) => ({
      text: ProfectionArcToDateMethod.name(method),
      value: method,
    }));

  // 弧转日期换算方式选择
  arcToDateMethod: ProfectionArcToDateMethod =
    this.processData.profection_arc_to_date_method;

  // 月返日小限算法选择
  customLunarDayProfectionMethod: CustomLunarDayProfectionMethod =
    this.storage.processData.lunar_day_profection_method ??
    CustomLunarDayProfectionMethod.Moon;

  // 月返日小限算法选项
  customLunarDayProfectionMethodOptions = Object.values(CustomLunarDayProfectionMethod)
    .filter((v): v is CustomLunarDayProfectionMethod => typeof v === 'string')
    .map((method) => ({
      text: CustomLunarDayProfectionMethod.name(method),
      value: method,
    }));

  private canvas?: StaticCanvas;
  @ViewChild('canvasRef') private canvasRef?: ElementRef<HTMLCanvasElement>;

  private destroy$ = new Subject<void>();
  private updateNativeDateSubject = new Subject<void>();
  private updateProcessDateSubject = new Subject<void>();
  private resetFiltersSubject = new Subject<void>();
  private resizeHelper = new CanvasResizeHelper(
    () => this.canvas,
    () => this.canvasRef,
    () => this.embedded,
    this.platform,
    this.destroy$,
    () => this.isLoading,
  );

  constructor(
    private platform: Platform,
    private api: ApiService,
    private storage: HoroStorageService,
    public config: Horoconfig,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
  ) {
    addIcons({ list, star });
  }

  ngOnInit() {
    if (this.embedded) {
      if (
        !this.inputHoroData ||
        !this.inputProcessData ||
        !this.inputMode
      ) {
        return;
      }
      this.horoData = this.inputHoroData;
      this.nativeDate = structuredClone(this.horoData.date);
      this.house = this.horoData.house;
      this.processData = this.inputProcessData;
      this.processDate = structuredClone(this.processData.date);
      this.arcToDateMethod =
        this.inputProcessData.profection_arc_to_date_method;
      this.customLunarDayProfectionMethod =
        this.inputProcessData.lunar_day_profection_method ??
        CustomLunarDayProfectionMethod.Moon;
      this.mode = this.inputMode;
    } else {
      this.mode = this.route.snapshot.data?.['mode'] || ProfectionMode.Medieval;
      this.titleService.setTitle(this.title);
    }

    this.initialized = true;
    this.setGeoFromHoroData();

    this.updateNativeDateSubject
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyUpdateNativeDate();
      });

    this.updateProcessDateSubject
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyUpdateProcessDate();
      });

    this.resetFiltersSubject
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyResetFilters();
      });

    this.fetchMedievalProfectionData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.embedded) return;
    // 首次初始化由 ngOnInit 处理，避免重复 fetch
    if (!this.initialized) return;

    let needRefetch = false;

    if (changes['inputHoroData'] && this.inputHoroData) {
      this.horoData = this.inputHoroData;
      this.nativeDate = structuredClone(this.horoData.date);
      this.house = this.horoData.house;
      this.setGeoFromHoroData();
      needRefetch = true;
    }

    if (changes['inputProcessData'] && this.inputProcessData) {
      this.processData = this.inputProcessData;
      this.processDate = structuredClone(this.processData.date);
      this.arcToDateMethod =
        this.inputProcessData.profection_arc_to_date_method;
      this.customLunarDayProfectionMethod =
        this.inputProcessData.lunar_day_profection_method ??
        CustomLunarDayProfectionMethod.Moon;
      needRefetch = true;
    }

    if (needRefetch) {
      this.fetchMedievalProfectionData();
    }
  }

  ngAfterViewInit(): void {
    this.canvas = this.createCanvas();
    this.resizeHelper.setupResizeObserver();
    this.drawChart();
  }

  private createCanvas(): StaticCanvas {
    return new StaticCanvas(this.canvasId);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

    this.resizeHelper.destroy();

    if (this.canvas) {
      this.canvas.dispose();
      this.canvas = undefined;
    }
  }

  private setGeoFromHoroData(): void {
    const geo = this.horoData.geo;
    const longDms = degreeToDMS(geo.long);
    this.geoLongD = Math.abs(longDms.d);
    this.geoLongM = Math.abs(longDms.m);
    this.geoLongS = Math.abs(longDms.s);
    this.geoEW = geo.long >= 0 ? EW.E : EW.W;

    const latDms = degreeToDMS(geo.lat);
    this.geoLatD = Math.abs(latDms.d);
    this.geoLatM = Math.abs(latDms.m);
    this.geoLatS = Math.abs(latDms.s);
    this.geoNS = geo.lat >= 0 ? NS.N : NS.S;
  }

  get geo(): GeoRequest {
    const long = this.geoLongD + this.geoLongM / 60 + this.geoLongS / 3600;
    const lat = this.geoLatD + this.geoLatM / 60 + this.geoLatS / 3600;
    return {
      long: this.geoEW === EW.E ? long : -long,
      lat: this.geoNS === NS.N ? lat : -lat,
    };
  }

  private validateGeo(): boolean {
    const result = validateGeo({
      longD: this.geoLongD,
      longM: this.geoLongM,
      longS: this.geoLongS,
      latD: this.geoLatD,
      latM: this.geoLatM,
      latS: this.geoLatS,
    });
    if (!result.valid) {
      this.message = result.message;
      this.isAlertOpen = true;
    }
    return result.valid;
  }

  fetchMedievalProfectionData(): void {
    if (this.isLoading) return;
    if (!this.validateGeo()) return;

    this.isLoading = true;
    this.cdr.markForCheck();

    if (this.mode === ProfectionMode.CustomLunarDay) {
      const requestData: CustomLunarDayProfectionRequest = {
        native_date: this.nativeDate,
        process_date: this.processDate,
        geo: this.geo,
        house: this.house,
        term_system: this.termSystem,
        method: this.customLunarDayProfectionMethod,
      };
      this.api
        .lunarDayProfection(requestData)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.cdr.markForCheck();
          }),
        )
        .subscribe({
          next: (response) => {
            this.medievalProfectionData = response;
            this.drawChart();
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.message = getApiErrorMessage(error);
            this.isAlertOpen = true;
            this.cdr.markForCheck();
          },
        });
    } else if (
      this.mode === ProfectionMode.CustomDay ||
      this.mode === ProfectionMode.CustomMonth
    ) {
      const requestData: DayProfectionRequest | MonthProfectionRequest = {
        native_date: this.nativeDate,
        process_date: this.processDate,
        geo: this.geo,
        house: this.house,
        term_system: this.termSystem,
      };
      const request$ =
        this.mode === ProfectionMode.CustomDay
          ? this.api.customDayProfection(requestData)
          : this.api.customMonthProfection(requestData);
      request$
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.cdr.markForCheck();
          }),
        )
        .subscribe({
          next: (response) => {
            this.medievalProfectionData = response;
            this.drawChart();
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.message = getApiErrorMessage(error);
            this.isAlertOpen = true;
            this.cdr.markForCheck();
          },
        });
    } else {
      const requestData: MedievalProfectionRequest = {
        native_date: this.nativeDate,
        process_date: this.processDate,
        geo: this.geo,
        house: this.house,
        term_system: this.termSystem,
        arc_to_date_method: this.arcToDateMethod,
      };
      this.api
        .medievalProfection(requestData)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.cdr.markForCheck();
          }),
        )
        .subscribe({
          next: (response) => {
            this.medievalProfectionData = response;
            this.drawChart();
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.message = getApiErrorMessage(error);
            this.isAlertOpen = true;
            this.cdr.markForCheck();
          },
        });
    }
  }

  private toHoroscopeComparison(
    horoscope: HoroscopeProfection,
  ): HoroscopeComparison {
    return {
      original_date: horoscope.native_date,
      comparison_date: horoscope.profection_date,
      original_geo: horoscope.geo,
      comparison_geo: horoscope.geo,
      house_name: horoscope.house_name,
      houses_cusps: horoscope.cusps,
      comparison_cusps: horoscope.cusps,
      original_asc: horoscope.asc,
      comparison_asc: horoscope.profection_asc,
      original_mc: horoscope.mc,
      comparison_mc: horoscope.profection_mc,
      original_dsc: horoscope.dsc,
      comparison_dsc: horoscope.profection_dsc,
      original_ic: horoscope.ic,
      comparison_ic: horoscope.profection_ic,
      original_part_of_fortune: horoscope.part_of_fortune,
      comparison_part_of_fortune: horoscope.profection_part_of_fortune,
      original_planets: horoscope.planets,
      comparison_planets: horoscope.profection_planets,
      aspects: horoscope.aspects,
      antiscoins: horoscope.antiscoins,
      contraantiscias: horoscope.contraantiscias,
    };
  }

  private drawChart(): void {
    if (!this.medievalProfectionData || !this.canvas) return;

    const comparisonData = this.toHoroscopeComparison(
      this.medievalProfectionData.horoscope,
    );

    drawHorosco(comparisonData, this.canvas, this.config, {
      width: this.config.horoscoImage.width,
      height: this.config.horoscoImage.height,
    });

    // 记录绘制后的原始 canvas 尺寸，用于 resize 时基于原始尺寸重新缩放
    this.resizeHelper.onDraw();
  }

  updateNativeDate(): void {
    if (this.isLoading) return;
    this.isLoading = true;
    this.cdr.markForCheck();
    this.updateNativeDateSubject.next();
  }

  private applyUpdateNativeDate(): void {
    this.isLoading = false;
    this.cdr.markForCheck();
    this.fetchMedievalProfectionData();
  }

  updateProcessDate(): void {
    if (this.isLoading) return;
    this.isLoading = true;
    this.cdr.markForCheck();
    this.updateProcessDateSubject.next();
  }

  private applyUpdateProcessDate(): void {
    this.isLoading = false;
    this.cdr.markForCheck();
    this.fetchMedievalProfectionData();
  }

  // 步进默认单位随小限类型：年小限为年，月小限为月，日小限为日
  get defaultStepUnit(): StepUnit {
    if (this.mode === ProfectionMode.CustomMonth) return StepUnit.Month;
    if (
      this.mode === ProfectionMode.CustomDay ||
      this.mode === ProfectionMode.CustomLunarDay
    ) {
      return StepUnit.Day;
    }
    return StepUnit.Year;
  }

  changeStep(step: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
  }) {
    let date = new Date(
      this.processDate.year,
      this.processDate.month - 1,
      this.processDate.day,
      this.processDate.hour,
      this.processDate.minute,
      this.processDate.second,
    );

    date.setFullYear(date.getFullYear() + step.year);
    date.setMonth(date.getMonth() + step.month);
    date.setDate(date.getDate() + step.day);
    date.setHours(date.getHours() + step.hour);
    date.setMinutes(date.getMinutes() + step.minute);
    date.setSeconds(date.getSeconds() + step.second);

    this.processDate.year = date.getFullYear();
    this.processDate.month = date.getMonth() + 1;
    this.processDate.day = date.getDate();
    this.processDate.hour = date.getHours();
    this.processDate.minute = date.getMinutes();
    this.processDate.second = date.getSeconds();
    this.cdr.markForCheck();

    this.updateProcessDate();
  }

  formatDate = formatDateUtil;

  formatArc = formatArcUtil;

  getPromittorPlanet(promittor: Promittor): PlanetName | null {
    return getPromittorPlanetUtil(promittor);
  }

  getPromittorAspect(
    promittor: Promittor,
  ): { aspect: number; isLeft: boolean } | null {
    return getPromittorAspectUtil(promittor);
  }

  getTermInfo(promittor: Promittor): { zodiac: string; dms: string } | null {
    return getTermInfoUtil(promittor, this.config);
  }

  getAntisciaInfo(promittor: Promittor): string | null {
    return getAntisciaInfoUtil(promittor);
  }

  getCusp(promittor: Promittor): number | null {
    return getCuspInfoUtil(promittor);
  }

  getSign(promittor: Promittor): number | null {
    return getSignInfoUtil(promittor);
  }

  // 小限盘各宫头的黄道位置（宫位号、星座、度、分，分补零对齐）
  get cuspPositions(): { house: number; zodiac: number; d: number; m: string }[] {
    if (!this.medievalProfectionData) return [];
    return this.medievalProfectionData.horoscope.profection_cusps.map((long, i) => {
      const zl = zodiacLong(long);
      const dms = degreeToDMS(zl.long);
      return { house: i + 1, zodiac: zl.zodiac, d: dms.d, m: dms.m.toString().padStart(2, '0') };
    });
  }

  get filteredDirectionData(): Direction[] {
    if (!this.medievalProfectionData) return [];
    return this.medievalProfectionData.directions.filter((item) => {
      const significatorMatch = checkSignificatorUtil(
        item.significator,
        this.selectedSignificatorPlanets,
        this.selectedSignificatorCusps,
      );
      const promittorMatch = checkPromittorTypeUtil(
        item.promittor,
        this.promittorTypeFilter,
      );
      const promittorPlanetMatch = checkPromittorPlanetUtil(
        item.promittor,
        this.selectedPromittorPlanets,
      );
      return significatorMatch && promittorMatch && promittorPlanetMatch;
    });
  }

  resetFilters(): void {
    if (this.isLoading) return;

    this.isLoading = true;
    this.cdr.markForCheck();
    this.selectedSignificatorPlanets = [];
    this.selectedSignificatorCusps = [];
    this.promittorTypeFilter = [];
    this.selectedPromittorPlanets = [];
    this.setGeoFromHoroData();
    this.resetFiltersSubject.next();
  }

  private applyResetFilters(): void {
    setTimeout(() => {
      this.isLoading = false;
      this.cdr.markForCheck();
    }, 100);
  }

  getSignificatorDisplayText(sig: PlanetName): string {
    return getSignificatorDisplayTextUtil(sig, this.config);
  }

  getSignificatorDisplayFontClass(sig: PlanetName): string | null {
    return getSignificatorDisplayFontClassUtil(sig, this.config);
  }

  getSignificatorPlanet(sig: Significator): PlanetName | null {
    return getSignificatorPlanetUtil(sig);
  }

  getSignificatorCusp(sig: Significator): number | null {
    return getSignificatorCuspUtil(sig);
  }

  toggleView(): void {
    this.viewMode = this.viewMode === 'chart' ? 'table' : 'chart';
    if (this.viewMode === 'chart') {
      setTimeout(() => {
        this.canvas = this.createCanvas();
        this.drawChart();
      });
    }
  }
}
