import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  HoroRequest,
  ProfectionRequest,
  ReturnRequest,
  HoroscopeComparisonRequest,
  FirdariaRequest,
  DirectionRequest,
  DirectionProgressedPositionRequest,
  SolarArcRequest,
  SolarArcComparisonRequest,
  DailyDirectionRequest,
  QiZhengRequst,
  QuadrantProcessRequest,
  QuadrantProcessLongitudeRequest,
  MedievalProfectionRequest,
  CustomLunarDayProfectionRequest,
  DayProfectionRequest,
  MonthProfectionRequest,
  HistoricalHoroRequest,
  SecondaryProgressionRequest,
  DerivedHoroRequest,
} from 'src/app/type/interface/request-data';
import {
  FirdariaPeriod,
  Horoscope,
  HoroscopeComparison,
  Profection,
  ReturnHoroscope,
  Direction,
  DirectionProgressedPosition,
  QuadrantProcess,
  MedievalProfection,
  HistoricalHoroResponse,
  SecondaryProgression,
  DerivedHoroscope,
  SolarArcComparison,
} from 'src/app/type/interface/response-data';
import { Horoscope as QiZhengHoroscope } from 'src/app/type/interface/response-qizheng';
import { environment } from 'src/environments/environment';
import { UpdateUserRequest } from '../../type/interface/user';
import { PageResponser } from '../../type/interface/page';
import {
  HoroscopeRecord,
  HoroscopeRecordRequest,
  UpdateHoroscopeRecordRequest,
  SearchHoroscopeRecordRequest,
} from '../../type/interface/horo-admin/horoscope-record';
import { LongLatResponse } from 'src/app/type/interface/horo-admin/longLat-response';
import { HistoricalHoroscopeRecord } from 'src/app/type/interface/horo-admin/historical-horoscope';
import {
  Dice,
  DiceRequest,
  UpdateDiceRequest,
} from 'src/app/type/interface/horo-admin/dice';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly url = `${environment.base_url}/api`;
  private readonly admin_url = environment.admin_url;

  constructor(private http: HttpClient) {}

  /**
   *
   * @returns 获取宫位系统
   */
  public getHouses(): Observable<Array<string>> {
    return this.http.get<Array<string>>(`${this.url}/houses`);
  }

  /**
   *
   * @returns 获取本命星盘
   */
  public getNativeHoroscope(data: HoroRequest): Observable<Horoscope> {
    return this.http.post<Horoscope>(`${this.url}/horo/native`, data);
  }

  /**
   *
   * @returns 获取衍生盘
   */
  public getDerivedHoroscope(
    data: DerivedHoroRequest,
  ): Observable<DerivedHoroscope> {
    return this.http.post<DerivedHoroscope>(`${this.url}/horo/derived`, data);
  }

  /**
   *
   * @returns 获取小限
   */
  public profection(data: ProfectionRequest): Observable<Profection> {
    return this.http.post<Profection>(
      `${this.url}/process/profection/general`,
      data,
    );
  }

  /**
   *
   * @returns 获取中世纪小限
   */
  public medievalProfection(
    data: MedievalProfectionRequest,
  ): Observable<MedievalProfection> {
    return this.http.post<MedievalProfection>(
      `${this.url}/process/profection/medieval/year`,
      data,
    );
  }

  /**
   *
   * @returns 获取自定义日小限
   */
  public customDayProfection(
    data: DayProfectionRequest,
  ): Observable<MedievalProfection> {
    return this.http.post<MedievalProfection>(
      `${this.url}/process/profection/custom/day`,
      data,
    );
  }

  /**
   *
   * @returns 获取自定义月小限
   */
  public customMonthProfection(
    data: MonthProfectionRequest,
  ): Observable<MedievalProfection> {
    return this.http.post<MedievalProfection>(
      `${this.url}/process/profection/custom/month`,
      data,
    );
  }

  /**
   *
   * @returns 获取月返日小限
   */
  public lunarDayProfection(
    data: CustomLunarDayProfectionRequest,
  ): Observable<MedievalProfection> {
    return this.http.post<MedievalProfection>(
      `${this.url}/process/profection/custom/lunar-day`,
      data,
    );
  }

  /**
   *
   * @returns 获取法达
   */
  public firdaria(data: FirdariaRequest): Observable<Array<FirdariaPeriod>> {
    return this.http.post<Array<FirdariaPeriod>>(
      `${this.url}/process/firdaria`,
      data,
    );
  }

  public direction(data: DirectionRequest): Observable<Array<Direction>> {
    return this.http.post<Array<Direction>>(
      `${this.url}/process/directions`,
      data,
    );
  }

  /**
   * Regiomontanus 黄道向运推进位置
   */
  public directionProgressedPosition(
    data: DirectionProgressedPositionRequest,
  ): Observable<Array<DirectionProgressedPosition>> {
    return this.http.post<Array<DirectionProgressedPosition>>(
      `${this.url}/process/directions/progressed_position`,
      data,
    );
  }

  public solarArc(data: SolarArcRequest): Observable<Array<Direction>> {
    return this.http.post<Array<Direction>>(
      `${this.url}/process/solar_arc`,
      data,
    );
  }

  /**
   * 获取太阳弧比较盘
   */
  public solarArcComparison(
    data: SolarArcComparisonRequest,
  ): Observable<SolarArcComparison> {
    return this.http.post<SolarArcComparison>(
      `${this.url}/process/solar_arc/comparison`,
      data,
    );
  }

  public dailyDirection(
    data: DailyDirectionRequest,
  ): Observable<Array<Direction>> {
    return this.http.post<Array<Direction>>(
      `${this.url}/process/daily_directions`,
      data,
    );
  }

  /**
   *
   * @returns 获取象限推运
   */
  public quadrantProcess(
    data: QuadrantProcessRequest,
  ): Observable<Array<QuadrantProcess>> {
    return this.http.post<Array<QuadrantProcess>>(
      `${this.url}/process/quadrant_process`,
      data,
    );
  }

  /**
   *
   * @returns 获取象限推运黄经
   */
  public quadrantProcessLongitude(
    data: QuadrantProcessLongitudeRequest,
  ): Observable<number> {
    return this.http.post<number>(
      `${this.url}/process/quadrant_process_longitude`,
      data,
    );
  }

  public secondaryProgression(
    data: SecondaryProgressionRequest,
  ): Observable<SecondaryProgression> {
    return this.http.post<SecondaryProgression>(
      `${this.url}/process/secondary_progression`,
      data,
    );
  }

  /**
   * 获取比较盘
   */
  public compare(
    data: HoroscopeComparisonRequest,
  ): Observable<HoroscopeComparison> {
    return this.http.post<HoroscopeComparison>(
      `${this.url}/process/compare`,
      data,
    );
  }

  /**
   *
   * @returns 获取太阳返照盘
   */
  public solarReturn(data: ReturnRequest): Observable<ReturnHoroscope> {
    return this.http.post<ReturnHoroscope>(
      `${this.url}/process/return/solar`,
      data,
    );
  }

  /**
   *
   * @returns 获取月亮返照盘
   */
  public lunarReturn(data: ReturnRequest): Observable<ReturnHoroscope> {
    return this.http.post<ReturnHoroscope>(
      `${this.url}/process/return/lunar`,
      data,
    );
  }

  /**
   *
   * @returns 获取每日回归盘
   */
  public dailyReturn(data: ReturnRequest): Observable<ReturnHoroscope> {
    return this.http.post<ReturnHoroscope>(
      `${this.url}/process/return/daily`,
      data,
    );
  }

  /**
   *
   * @returns 获取七政
   */
  public qizheng(data: QiZhengRequst): Observable<QiZhengHoroscope> {
    return this.http.post<QiZhengHoroscope>(`${this.url}/qizheng/horo`, data);
  }

  // 更新新user
  updateUser(user: UpdateUserRequest): Observable<void> {
    return this.http.put<void>(`${this.admin_url}/user`, user);
  }

  // 获取HoroscopeRecord
  getNatives(
    page: number,
    size: number,
  ): Observable<PageResponser<Array<HoroscopeRecord>>> {
    return this.http.get<PageResponser<Array<HoroscopeRecord>>>(
      `${this.admin_url}/horoscopes?page=${page}&size=${size}`,
    );
  }

  // 根据id获取HoroscopeRecord
  getNativeById(id: number): Observable<HoroscopeRecord> {
    return this.http.get<HoroscopeRecord>(`${this.admin_url}/horoscopes/${id}`);
  }

  // 新增HoroscopeRecord
  addNative(native: HoroscopeRecordRequest): Observable<HoroscopeRecord> {
    return this.http.post<HoroscopeRecord>(
      `${this.admin_url}/horoscopes`,
      native,
    );
  }

  // 更新HoroscopeRecord
  updateNative(
    id: number,
    native: UpdateHoroscopeRecordRequest,
  ): Observable<void> {
    return this.http.put<void>(`${this.admin_url}/horoscopes/${id}`, native);
  }

  // 删除HoroscopeRecord
  deleteNative(id: number): Observable<void> {
    return this.http.delete<void>(`${this.admin_url}/horoscopes/${id}`);
  }

  /**
   * 查询经纬度
   * @param name 地名
   */
  getLongLat(name: string): Observable<Array<LongLatResponse>> {
    return this.http.get<Array<LongLatResponse>>(
      `${this.admin_url}/location_search?q=${name}`,
    );
  }

  // 搜索horoscopes记录
  searchHoroscopes(
    params: SearchHoroscopeRecordRequest & Record<string, string | number>,
  ): Observable<PageResponser<Array<HoroscopeRecord>>> {
    return this.http.get<PageResponser<Array<HoroscopeRecord>>>(
      `${this.admin_url}/horoscopes/search`,
      { params },
    );
  }

  // 古代星盘计算
  getHistoricalHoroscope(
    data: HistoricalHoroRequest,
  ): Observable<HistoricalHoroResponse> {
    return this.http.post<HistoricalHoroResponse>(
      `${this.url}/horo/historical`,
      data,
    );
  }

  // 获取古代星盘记录列表
  getHistoricalRecords(
    page: number,
    size: number,
  ): Observable<PageResponser<Array<HistoricalHoroscopeRecord>>> {
    return this.http.get<PageResponser<Array<HistoricalHoroscopeRecord>>>(
      `${this.admin_url}/historical-horoscopes?page=${page}&size=${size}`,
    );
  }

  // 搜索古代星盘记录
  searchHistoricalRecords(
    params: SearchHoroscopeRecordRequest & Record<string, string | number>,
  ): Observable<PageResponser<Array<HistoricalHoroscopeRecord>>> {
    return this.http.get<PageResponser<Array<HistoricalHoroscopeRecord>>>(
      `${this.admin_url}/historical-horoscopes/search`,
      { params },
    );
  }

  // 新增骰子记录
  addDice(dice: DiceRequest): Observable<Dice> {
    return this.http.post<Dice>(`${this.admin_url}/dice`, dice)
  }

  // 更新骰子记录
  updateDice(id: number, dice: UpdateDiceRequest): Observable<void> {
    return this.http.put<void>(`${this.admin_url}/dice/${id}`, dice)
  }
}
