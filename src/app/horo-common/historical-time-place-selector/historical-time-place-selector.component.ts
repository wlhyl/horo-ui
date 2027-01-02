import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { AlertController, ModalController, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { listOutline } from 'ionicons/icons';
import { HistoricalArchiveSelectionModalComponent } from '../historical-archive-selection-modal/historical-archive-selection-modal.component';
import { AuthService } from 'src/app/services/auth/auth.service';
import { HistoricalHoroscopeRecord } from 'src/app/type/interface/horo-admin/historical-horoscope';
import { DateRequest, GeoRequest } from 'src/app/type/interface/request-data';
import { Result } from 'src/app/type/interface/result';
import { julianToGregorian } from 'src/app/utils/julian-calendar/julian-calendar';

/**
 * 古代星盘记录中的时间与地点，用于回填本命盘表单后重新绘制星盘
 */
export interface HistoricalTimePlace {
  date: DateRequest;
  geo_name: string;
  geo: GeoRequest;
}

@Component({
  selector: 'app-historical-time-place-selector',
  templateUrl: './historical-time-place-selector.component.html',
  styleUrls: ['./historical-time-place-selector.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonButton, IonIcon],
})
export class HistoricalTimePlaceSelectorComponent {
  @Output() timePlaceSelected = new EventEmitter<HistoricalTimePlace>();

  constructor(
    private modalController: ModalController,
    private alertController: AlertController,
    private authService: AuthService,
  ) {
    addIcons({ listOutline });
  }

  async selectFromHistorical(): Promise<void> {
    if (!this.authService.isAuth) {
      const alert = await this.alertController.create({
        header: '提示',
        message: '请先登录后再从档案库选择记录',
        buttons: ['确定'],
      });
      await alert.present();
      return;
    }

    const modal = await this.modalController.create({
      component: HistoricalArchiveSelectionModalComponent,
      breakpoints: [0, 0.5, 1],
      initialBreakpoint: 1,
      backdropDismiss: false,
    });

    await modal.present();

    const { data } = await modal.onDidDismiss();

    if (!data) return;

    const result = this.convertRecordToTimePlace(data);

    if (!result.ok) {
      const alert = await this.alertController.create({
        header: '提示',
        message: `该记录无法用于绘制星盘：${result.error}`,
        buttons: ['确定'],
      });
      await alert.present();
      return;
    }

    this.timePlaceSelected.emit(result.value);
  }

  private convertRecordToTimePlace(
    record: HistoricalHoroscopeRecord,
  ): Result<HistoricalTimePlace, string> {
    if (record.year === null) return { ok: false, error: '缺少年份' };
    if (record.month === null) return { ok: false, error: '缺少月份' };
    if (record.day === null) return { ok: false, error: '缺少日期' };
    if (record.time_zone_offset === null) return { ok: false, error: '缺少时区' };
    if (!record.location) return { ok: false, error: '缺少地点' };

    const { year, month, day, hour, minute, second, time_zone_offset, location } = record;

    const gregorian = record.is_julian
      ? julianToGregorian(year, month, day)
      : { year, month, day };

    let long =
      location.longitude_degree +
      location.longitude_minute / 60 +
      location.longitude_second / 3600;
    let lat =
      location.latitude_degree +
      location.latitude_minute / 60 +
      location.latitude_second / 3600;
    if (!location.is_east) long = -long;
    if (!location.is_north) lat = -lat;

    return {
      ok: true,
      value: {
        date: {
          year: gregorian.year,
          month: gregorian.month,
          day: gregorian.day,
          hour: hour ?? 0,
          minute: minute ?? 0,
          second: second ?? 0,
          tz: time_zone_offset,
          st: record.is_dst ?? false,
        },
        geo_name: location.name,
        geo: {
          long,
          lat,
        },
      },
    };
  }
}
