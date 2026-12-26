import { Component, OnInit, OnChanges, Input, SimpleChanges, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  IonAlert,
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonLabel,
  IonRow,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ApiService } from 'src/app/services/api/api.service';
import { HoroStorageService } from 'src/app/services/horostorage/horostorage.service';
import { HoroRequest, ProcessRequest, ProfectionRequest } from 'src/app/type/interface/request-data';
import { HoroDateTime, Profection } from 'src/app/type/interface/response-data';
import { DeepReadonly } from 'src/app/type/interface/deep-readonly';
import { getApiErrorMessage } from 'src/app/utils/api-error/api-error';

@Component({
  selector: 'app-profection',
  templateUrl: './profection.component.html',
  styleUrls: ['./profection.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonAlert, IonBackButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonLabel, IonRow, IonTitle, IonToolbar],
})
export class ProfectionComponent implements OnInit, OnChanges {
  @Input() inputHoroData?: HoroRequest;
  @Input() inputProcessData?: ProcessRequest;
  @Input() embedded: boolean = false;

  horoData: DeepReadonly<HoroRequest> = this.storage.horoData;
  processData: DeepReadonly<ProcessRequest> = this.storage.processData;
  profection: Profection = {
    year_house: 0,
    month_house: 0,
    day_house: 0,
    hour_house: 0,
    date_per_house: [],
    hour_per_house: [],
  };

  isAlertOpen = false;
  alertButtons = ['OK'];
  message = '';

  isDatePerHouseCollapsed = false;
  isHourPerHouseCollapsed = false;

  // 是否完成初始化（embedded 模式下输入缺失时为 false，阻止模板渲染）
  initialized = false;

  title = '小限';

  constructor(
    private api: ApiService,
    private storage: HoroStorageService,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    if (this.embedded) {
      if (!this.inputHoroData || !this.inputProcessData) {
        return;
      }
      this.horoData = this.inputHoroData;
      this.processData = this.inputProcessData;
    } else {
      this.titleService.setTitle(this.title);
    }

    this.initialized = true;
    this.fetchProfection();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.embedded) return;
    // 首次初始化由 ngOnInit 处理，避免重复 fetch
    if (!this.initialized) return;

    let needRefetch = false;

    if (changes['inputHoroData'] && this.inputHoroData) {
      this.horoData = this.inputHoroData;
      needRefetch = true;
    }

    if (changes['inputProcessData'] && this.inputProcessData) {
      this.processData = this.inputProcessData;
      needRefetch = true;
    }

    if (needRefetch) {
      this.fetchProfection();
    }
  }

  private fetchProfection(): void {
    const profectionData: ProfectionRequest = {
      native_date: this.horoData.date,
      process_date: this.processData.date,
    };
    this.api.profection(profectionData).subscribe({
      next: (response) => {
        this.profection = response;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.message = getApiErrorMessage(error);
        this.isAlertOpen = true;
        this.cdr.markForCheck();
      },
    });
  }

  formatDate(date: HoroDateTime): string {
    return `${date.year}-${date.month.toString().padStart(2, '0')}-${date.day.toString().padStart(2, '0')} ${date.hour.toString().padStart(2, '0')}:${date.minute.toString().padStart(2, '0')}:${date.second.toString().padStart(2, '0')}`;
  }
}
