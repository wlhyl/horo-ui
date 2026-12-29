import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  signal,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  IonAlert,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api/api.service';
import { getApiErrorMessage } from 'src/app/utils/api-error/api-error';
import { Horoconfig } from 'src/app/services/config/horo-config.service';
import { HoroStorageService } from 'src/app/services/horostorage/horostorage.service';
import { HoroCommonModule } from 'src/app/horo-common/horo-common.module';
import {
  DateRequest,
  DirectionProgressedPositionRequest,
  GeoRequest,
  HoroRequest,
  ProcessRequest,
} from 'src/app/type/interface/request-data';
import {
  DirectionProgressedPosition,
  ProgressedPosition,
} from 'src/app/type/interface/response-data';
import { PlanetName } from 'src/app/type/enum/planet';
import { DirectionMethod } from 'src/app/process/enum/direction-method';
import { ArcToDateMethod } from 'src/app/process/enum/arc-to-date-method';
import { EW, NS } from 'src/app/horo-common/geo/enum';
import { validateGeo } from 'src/app/utils/geo-validation/geo-validation';
import { degreeToDMS } from 'src/app/utils/horo-math/horo-math';
import { DeepReadonly } from 'src/app/type/interface/deep-readonly';
import {
  ALL_SIGNIFICATORS,
  formatArc as formatArcUtil,
  formatDegreeWithSign as formatDegreeWithSignUtil,
  formatEclipticLong as formatEclipticLongUtil,
  getSignificatorDisplayFontClass as getSignificatorDisplayFontClassUtil,
  getSignificatorDisplayText as getSignificatorDisplayTextUtil,
} from 'src/app/utils/direction-utils/direction-utils';

interface ProgressedPositionRow {
  name: PlanetName;
  arc: number;
  direction: string;
  pos: ProgressedPosition;
}

@Component({
  selector: 'app-progressed-position',
  templateUrl: './progressed_position.component.html',
  styleUrls: ['./progressed_position.component.scss'],
  standalone: true,
  imports: [IonAlert, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonLabel, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar, FormsModule, HoroCommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressedPositionComponent implements OnInit, OnChanges {
  @Input() inputHoroData?: HoroRequest;
  @Input() inputProcessData?: ProcessRequest;
  @Input() embedded: boolean = false;

  title = '主向推进位置';

  isAlertOpen = signal(false);
  alertButtons = ['OK'];
  message = signal('');

  // 是否完成初始化（embedded 模式下输入缺失时为 false，阻止模板渲染）
  initialized = false;

  horoData: DeepReadonly<HoroRequest> = this.storage.horoData;

  positions = signal<Array<DirectionProgressedPosition>>([]);
  isLoading = signal(false);

  nativeDate: DateRequest = structuredClone(this.horoData.date);
  // 默认推运时间取推运页面设置的推运时间
  processDate: DateRequest = structuredClone(this.storage.processData.date);

  selectedSignificators: PlanetName[] = [];

  // 后端 progressed_position 返回四轴、福点、七行星与两对月交点，集合与 ALL_SIGNIFICATORS 一致
  readonly significatorOptions = ALL_SIGNIFICATORS;

  // 主限法算法与换算方式默认取推运页面设置
  directionMethod: DirectionMethod = this.storage.processData.direction_method;
  arcToDateMethod: ArcToDateMethod =
    this.storage.processData.arc_to_date_method;

  // 宫位系统默认取本命盘设置，页面上可切换（当前后端仅支持 Regiomontanus，预留其它宫位）
  house: string = this.horoData.house;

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

  constructor(
    private api: ApiService,
    private storage: HoroStorageService,
    public config: Horoconfig,
    private titleService: Title,
  ) {}

  ngOnInit() {
    if (this.embedded) {
      if (!this.inputHoroData) {
        return;
      }
      this.applyHoroData(this.inputHoroData);
      if (this.inputProcessData) {
        this.processDate = structuredClone(this.inputProcessData.date);
        this.directionMethod = this.inputProcessData.direction_method;
        this.arcToDateMethod = this.inputProcessData.arc_to_date_method;
      }
    } else {
      this.titleService.setTitle(this.title);
    }

    this.initialized = true;
    this.setGeoFromHoroData();
    this.fetchData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.embedded) return;
    // 首次初始化由 ngOnInit 处理，避免重复 fetch
    if (!this.initialized) return;

    let needRefetch = false;

    if (changes['inputHoroData'] && this.inputHoroData) {
      this.applyHoroData(this.inputHoroData);
      this.setGeoFromHoroData();
      needRefetch = true;
    }

    if (changes['inputProcessData'] && this.inputProcessData) {
      this.processDate = structuredClone(this.inputProcessData.date);
      this.directionMethod = this.inputProcessData.direction_method;
      this.arcToDateMethod = this.inputProcessData.arc_to_date_method;
      needRefetch = true;
    }

    if (needRefetch) {
      this.fetchData();
    }
  }

  private applyHoroData(horoData: HoroRequest): void {
    this.horoData = horoData;
    this.nativeDate = structuredClone(horoData.date);
    this.house = horoData.house;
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
      this.message.set(result.message);
      this.isAlertOpen.set(true);
    }
    return result.valid;
  }

  fetchData(): void {
    if (this.isLoading()) return;
    if (!this.validateGeo()) return;

    // 后端当前仅实现黄道向运 + 1度=1年 + Regiomontanus 组合，其余选择由后端返回未实现错误
    const request: DirectionProgressedPositionRequest = {
      native_date: this.nativeDate,
      process_date: this.processDate,
      geo: this.geo,
      method: this.directionMethod,
      arc_to_date_method: this.arcToDateMethod,
      house: this.house,
    };

    this.isLoading.set(true);
    this.api.directionProgressedPosition(request).subscribe({
      next: (response) => {
        this.positions.set(response);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.message.set(getApiErrorMessage(error));
        this.isAlertOpen.set(true);
        this.isLoading.set(false);
      },
    });
  }

  updateData(): void {
    this.fetchData();
  }

  resetFilters(): void {
    if (this.isLoading()) return;

    this.isLoading.set(true);
    this.selectedSignificators = [];
    this.setGeoFromHoroData();
    setTimeout(() => {
      this.isLoading.set(false);
    }, 100);
  }

  get filteredPositions(): Array<DirectionProgressedPosition> {
    const positions = this.positions();
    if (this.selectedSignificators.length === 0) return positions;
    return positions.filter((p) =>
      this.selectedSignificators.includes(p.name),
    );
  }

  // 每颗象征星展开为正向、反向两行
  get rows(): ProgressedPositionRow[] {
    return this.filteredPositions.flatMap((p) => [
      { name: p.name, arc: p.arc, direction: '正向', pos: p.forward },
      { name: p.name, arc: p.arc, direction: '反向', pos: p.backward },
    ]);
  }

  formatArc = formatArcUtil;

  formatDegreeWithSign = formatDegreeWithSignUtil;

  formatEclipticLong = formatEclipticLongUtil;

  getSignificatorDisplayText(sig: PlanetName): string {
    return getSignificatorDisplayTextUtil(sig, this.config);
  }

  getSignificatorDisplayFontClass(sig: PlanetName): string | null {
    return getSignificatorDisplayFontClassUtil(sig, this.config);
  }
}
