import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  OnChanges,
  Input,
  SimpleChanges,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  IonAlert,
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  Platform,
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { finalize, Subject } from 'rxjs';
import { StaticCanvas } from 'fabric';

import { ApiService } from 'src/app/services/api/api.service';
import { Horoconfig } from 'src/app/services/config/horo-config.service';
import { HoroStorageService } from 'src/app/services/horostorage/horostorage.service';
import { HoroCommonModule } from 'src/app/horo-common/horo-common.module';
import { HoroRequest } from 'src/app/type/interface/request-data';
import { Horoscope } from 'src/app/type/interface/response-data';
import { DeepReadonly } from 'src/app/type/interface/deep-readonly';
import { PlanetName } from 'src/app/type/enum/planet';
import { Zodiac } from 'src/app/type/enum/zodiac';
import { getApiErrorMessage } from 'src/app/utils/api-error/api-error';
import {
  renderElements,
  Drawable,
  calculateHouseElements,
  calculatePlanetElements,
  calculateNotesElements,
} from 'src/app/utils/image/horo';
import {
  calculatePromittors,
  calculatePromittorElements,
  calculateTermBounds,
  PromittorPoint,
  Selection,
} from 'src/app/utils/image/promittor';
import { termTable } from 'src/app/utils/image/zodiac';
import { TermSystem } from 'src/app/type/enum/term-system';
import { CanvasResizeHelper } from 'src/app/utils/image/canvas-resize-helper';

@Component({
  selector: 'app-promittor',
  templateUrl: './promittor.component.html',
  styleUrls: ['./promittor.component.scss'],
  standalone: true,
  imports: [IonAlert, IonBackButton, IonButtons, IonContent, IonHeader, IonLabel, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar, FormsModule, HoroCommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PromittorComponent
  implements OnInit, OnChanges, AfterViewInit, OnDestroy
{
  @Input() inputHoroData?: HoroRequest;
  @Input() inputHoroscope?: Horoscope | null;
  @Input() canvasId: string = 'canvas';
  @Input() embedded: boolean = false;

  isAlertOpen = false;
  alertButtons = ['OK'];
  message = '';

  initialized = false;
  loading = false;

  title = '承诺星盘';

  private horoData!: DeepReadonly<HoroRequest>;

  horoscoData: Horoscope | null = null;
  promittors: PromittorPoint[] = [];
  selection: Selection = { kind: 'none' };
  selectedZodiac: Zodiac | null = null;

  readonly zodiacOptions: Zodiac[] = Object.values(Zodiac).filter(
    (v): v is Zodiac => typeof v === 'number',
  );

  private canvas?: StaticCanvas;
  @ViewChild('canvasRef') private canvasRef?: ElementRef<HTMLCanvasElement>;

  private destroy$ = new Subject<void>();
  private resizeHelper = new CanvasResizeHelper(
    () => this.canvas,
    () => this.canvasRef,
    () => this.embedded,
    this.platform,
    this.destroy$,
    () => this.loading,
  );

  private static readonly ALL_PLANETS: PlanetName[] = [
    PlanetName.Sun,
    PlanetName.Moon,
    PlanetName.Mercury,
    PlanetName.Venus,
    PlanetName.Mars,
    PlanetName.Jupiter,
    PlanetName.Saturn,
    PlanetName.MeanNorthNode,
    PlanetName.MeanSouthNode,
    PlanetName.TrueNorthNode,
    PlanetName.TrueSouthNode,
    PlanetName.PartOfFortune,
  ];

  // 界系统为组件本地状态，不写入全局存储；初始值取当前全局选择
  termSystem = this.storage.termSystem;

  readonly termSystemOptions = TermSystem.options();

  get selectablePlanets(): PlanetName[] {
    if (this.selectedZodiac === null) {
      return PromittorComponent.ALL_PLANETS;
    }
    return termTable(this.termSystem, this.selectedZodiac).map((t) => t.p);
  }

  constructor(
    private platform: Platform,
    private api: ApiService,
    private storage: HoroStorageService,
    public config: Horoconfig,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    if (this.inputHoroscope) {
      // 直接使用外部传入的星盘数据（如古代星盘适配后的数据），无需请求 API
      this.applyHoroscope(this.inputHoroscope);
      this.initialized = true;
      return;
    }

    if (this.embedded) {
      // embedded 调用方必须传入 inputHoroData，缺失时提示用户
      if (!this.inputHoroData) {
        this.message = '缺少星盘数据';
        this.isAlertOpen = true;
        return;
      }
      this.horoData = this.inputHoroData;
    } else {
      this.horoData = this.storage.horoData;
      this.titleService.setTitle(this.title);
    }

    this.initialized = true;
    this.fetchHoroscope();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.embedded) return;
    // 首次初始化由 ngOnInit 处理，避免重复 fetch
    if (!this.initialized) return;

    if (changes['inputHoroData'] && this.inputHoroData) {
      this.horoData = this.inputHoroData;
      this.fetchHoroscope();
    }
  }

  private applyHoroscope(data: Horoscope) {
    this.horoscoData = data;
    this.promittors = calculatePromittors(data.planets, data.part_of_fortune);
  }

  ngAfterViewInit(): void {
    this.canvas = new StaticCanvas(this.canvasId);
    this.resizeHelper.setupResizeObserver();
    this.drawChart();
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

  private fetchHoroscope() {
    this.loading = true;
    this.cdr.markForCheck();
    this.api
      .getNativeHoroscope(this.horoData)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (data) => {
          this.horoscoData = data;
          this.promittors = calculatePromittors(
            data.planets,
            data.part_of_fortune,
          );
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

  private drawChart() {
    if (!this.horoscoData || !this.canvas) return;

    const width = this.config.promittorImage.width;
    const height = this.config.promittorImage.height;
    const cx = width / 2;
    const cy = height / 2;
    const rBase = 320;
    const r1 = 270;
    const rPtolemyOut = 350;
    const rPtolemyIn = 320;
    const rPromittor = 365;
    const rOuter = 380;

    const firstCuspLong = this.horoscoData.cusps[0];

    const houseElements = calculateHouseElements(
      this.horoscoData.cusps,
      this.config,
      { cx, cy, r0: rBase, r1 },
    );

    // 本命行星过滤：
    // - none: 显示全部
    // - planet/term: 隐藏全部（由承诺星合相替代，避免重复叠加与避让冲突）
    const allPlanets = this.config.filterByNodeDisplay([
      ...this.horoscoData.planets,
      this.horoscoData.asc,
      this.horoscoData.mc,
      this.horoscoData.dsc,
      this.horoscoData.ic,
      this.horoscoData.part_of_fortune,
    ]);
    const planetElements =
      this.selection.kind === 'none'
        ? calculatePlanetElements(
            allPlanets,
            firstCuspLong,
            this.config,
            { cx, cy, r: r1 },
          )
        : [];

    const noteElements = calculateNotesElements(this.horoscoData, this.config);
    const termElements = calculateTermBounds(this.config, {
      cx,
      cy,
      rInner: rPtolemyIn,
      rOuter: rPtolemyOut,
      firstCuspLong,
      termSystem: this.termSystem,
      selectedTerm:
        this.selection.kind === 'term'
          ? { zodiac: this.selection.zodiac, planet: this.selection.planet }
          : null,
    });
    // 选中行星/界时承诺星显示在内圈(r1)，否则显示在外圈色点(rPromittor)
    const promittorElements = calculatePromittorElements(
      this.promittors,
      this.config,
      {
        cx,
        cy,
        r: this.selection.kind === 'none' ? rPromittor : r1,
        firstCuspLong,
        termSystem: this.termSystem,
        selection: this.selection,
      },
    );

    const outerCircle: Drawable[] = [
      {
        type: 'circle',
        left: cx,
        top: cy,
        radius: rOuter,
        fill: '',
        stroke: 'black',
      },
    ];

    this.canvas.clear();
    renderElements(
      this.canvas,
      [
        ...houseElements,
        ...planetElements,
        ...noteElements,
        ...termElements,
        ...promittorElements,
        ...outerCircle,
      ],
      { width, height },
    );

    this.resizeHelper.onDraw();
  }

  onTermSystemChange() {
    // 界选择按行星保存，行星集合两表一致，切换后无需调整
    this.drawChart();
    this.cdr.markForCheck();
  }

  onSelectZodiac(zodiac: Zodiac | null) {
    // 提取当前选中的行星（行星模式或界模式）
    let currentPlanet: PlanetName | null = null;
    if (this.selection.kind === 'planet') {
      currentPlanet = this.selection.planet;
    } else if (this.selection.kind === 'term') {
      currentPlanet = this.selection.planet;
    }

    this.selectedZodiac = zodiac;

    // 在新上下文中保留选中行星
    if (currentPlanet !== null && zodiac !== null) {
      const hasTerm = termTable(this.termSystem, zodiac).some(
        (t) => t.p === currentPlanet,
      );
      this.selection = hasTerm
        ? { kind: 'term', zodiac, planet: currentPlanet }
        : { kind: 'none' };
    } else if (currentPlanet !== null && zodiac === null) {
      this.selection = { kind: 'planet', planet: currentPlanet };
    } else {
      this.selection = { kind: 'none' };
    }

    this.drawChart();
    this.cdr.markForCheck();
  }

  isPlanetBtnActive(planet: PlanetName): boolean {
    if (this.selection.kind === 'planet') {
      return this.selection.planet === planet;
    }
    if (this.selection.kind === 'term') {
      return this.selection.planet === planet;
    }
    return false;
  }

  onSelectPlanet(planet: PlanetName | null) {
    if (planet === null) {
      this.selection = { kind: 'none' };
    } else if (this.selectedZodiac !== null) {
      // 星座已选：进入界模式
      const hasTerm = termTable(this.termSystem, this.selectedZodiac).some(
        (t) => t.p === planet,
      );
      if (
        this.selection.kind === 'term' &&
        this.selection.zodiac === this.selectedZodiac &&
        this.selection.planet === planet
      ) {
        this.selection = { kind: 'none' };
      } else if (hasTerm) {
        this.selection = {
          kind: 'term',
          zodiac: this.selectedZodiac,
          planet,
        };
      } else {
        this.selection = { kind: 'none' };
      }
    } else {
      // 星座未选：原行星模式
      if (
        this.selection.kind === 'planet' &&
        this.selection.planet === planet
      ) {
        this.selection = { kind: 'none' };
      } else {
        this.selection = { kind: 'planet', planet };
      }
    }
    this.drawChart();
    this.cdr.markForCheck();
  }
}
