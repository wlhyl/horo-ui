import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { addIcons } from 'ionicons';
import { timeOutline } from 'ionicons/icons';

@Component({
  selector: 'horo-date-time',
  templateUrl: './date-time.component.html',
  styleUrls: ['./date-time.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeComponent implements OnInit, OnChanges {
  @Input()
  year = 0;

  @Input()
  month = 1;
  @Input()
  day = 1;
  @Input()
  hour = 0;
  @Input()
  minute = 0;
  @Input()
  second = 0;

  @Input()
  disabled = false;

  @Output()
  yearChange = new EventEmitter<number>();

  @Output()
  monthChange = new EventEmitter<number>();

  @Output()
  dayChange = new EventEmitter<number>();

  @Output()
  hourChange = new EventEmitter<number>();

  @Output()
  minuteChange = new EventEmitter<number>();

  @Output()
  secondChange = new EventEmitter<number>();

  // 用户确认选择器或点击"现在"图标时触发一次，携带完整日期时间
  @Output()
  dateChange = new EventEmitter<{
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
  }>();

  years = [...Array(300)].map((_, index) => 1900 + index);

  // false: 滚轮选择（默认），true: 手动输入，可输入1900年以前的年份
  inputMode = false;

  months = [...Array(12)].map((_, index) => 1 + index);

  get days() {
    // month从0开始
    // 获取本月最后一天: 等于，下一个月第0天
    // 本月: month-1
    // 下一个月: (month-1) + 1= month
    let lastDay = new Date(
      this.currentValue.year,
      this.currentValue.month,
      0
    ).getDate();
    return [...Array(lastDay)].map((_, index) => index + 1);
  }

  hours = [...Array(24)].map((_, index) => index);

  minutes = [...Array(60)].map((_, index) => index);

  seconds = [...Array(60)].map((_, index) => index);

  currentValue = {
    year: 0,
    month: 0,
    day: 0,
    hour: 0,
    minute: 0,
    second: 0,
  };

  isOpen = false;

  constructor() {
    addIcons({
      timeOutline,
    });
  }

  ngOnInit() {}

  // year 、month、day、hour、minute、second 不可以直接绑定到选择的值上
  // 因为这些值值改变后，页面上的日期也会改变
  // 当year、month、day、hour、minute、second变化时，更新currentValue
  // 情况1. 用户向组件传递值
  // 情况2. 用户点击图标按钮
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['year']) {
      this.currentValue.year = changes['year'].currentValue;
      this.ensureYearInPicker(this.currentValue.year);
    }

    if (changes['month']) {
      this.currentValue.month = changes['month'].currentValue;
    }

    if (changes['day']) {
      this.currentValue.day = changes['day'].currentValue;
    }

    if (changes['hour']) {
      this.currentValue.hour = changes['hour'].currentValue;
    }

    if (changes['minute']) {
      this.currentValue.minute = changes['minute'].currentValue;
    }

    if (changes['second']) {
      this.currentValue.second = changes['second'].currentValue;
    }
  }

  // 在选择模式与手动输入模式之间切换
  toggleInputMode() {
    if (this.inputMode) {
      // 从手动输入切回滚轮时，先收敛非法值并保证当前年份在滚轮范围内
      this.clampCurrentValue();
      this.ensureYearInPicker(this.currentValue.year);
    }
    this.inputMode = !this.inputMode;
  }

  // 确定按钮：手动输入模式下先把各字段收敛到合法范围再返回
  confirm() {
    if (this.inputMode) {
      this.clampCurrentValue();
    }
    return this.currentValue;
  }

  // 保证 year 在滚轮的可选范围内：默认1900-2199，
  // 超出该范围（如手动输入1900年以前）时以该年份为中心生成新的范围
  private ensureYearInPicker(year: number): void {
    const min = this.years[0];
    const max = this.years[this.years.length - 1];
    if (year >= min && year <= max) {
      return;
    }
    const start = year >= 1900 && year <= 2199 ? 1900 : year - 150;
    this.years = [...Array(300)].map((_, index) => start + index);
  }

  // 把手动输入的字段收敛到合法范围，非法输入回退为上次确认的值
  private clampNumber(value: number, fallback: number, min: number, max: number): number {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) {
      return fallback;
    }
    return Math.min(max, Math.max(min, n));
  }

  private clampCurrentValue(): void {
    // 年份下限取100：Date 构造函数会把 0-99 解析为 1900-1999，需避开
    this.currentValue.year = this.clampNumber(this.currentValue.year, this.year, 100, 9999);
    this.currentValue.month = this.clampNumber(this.currentValue.month, this.month, 1, 12);
    this.currentValue.hour = this.clampNumber(this.currentValue.hour, this.hour, 0, 23);
    this.currentValue.minute = this.clampNumber(this.currentValue.minute, this.minute, 0, 59);
    this.currentValue.second = this.clampNumber(this.currentValue.second, this.second, 0, 59);
    const lastDay = new Date(this.currentValue.year, this.currentValue.month, 0).getDate();
    this.currentValue.day = this.clampNumber(this.currentValue.day, this.day, 1, lastDay);
  }

  onIonChangeYear(event: CustomEvent) {
    this.currentValue.year = event.detail.value;
  }

  onIonChangeMonth(event: CustomEvent) {
    this.currentValue.month = event.detail.value;
  }

  onIonChangeDay(event: CustomEvent) {
    this.currentValue.day = event.detail.value;
  }

  onIonChangeHour(event: CustomEvent) {
    this.currentValue.hour = event.detail.value;
  }

  onIonChangeMinute(event: CustomEvent) {
    this.currentValue.minute = event.detail.value;
  }

  onIonChangeSecond(event: CustomEvent) {
    this.currentValue.second = event.detail.value;
  }

  onDidDismiss(event: CustomEvent) {
    // 点击确认时：event的值是 currentValue
    // 点击取消时；event的值是 null
    this.isOpen = false;

    if (event.detail.data) {
      this.year = event.detail.data.year;
      this.month = event.detail.data.month;
      this.day = event.detail.data.day;
      this.hour = event.detail.data.hour;
      this.minute = event.detail.data.minute;
      this.second = event.detail.data.second;

      this.emit();
    } else {
      this.currentValue.year = this.year;
      this.currentValue.month = this.month;
      this.currentValue.day = this.day;
      this.currentValue.hour = this.hour;
      this.currentValue.minute = this.minute;
      this.currentValue.second = this.second;
    }

    this.ensureYearInPicker(this.year);
  }

  nowDate() {
    let t = new Date();
    this.year = t.getFullYear();
    this.month = t.getMonth() + 1;
    this.day = t.getDate();
    this.hour = t.getHours();
    this.minute = t.getMinutes();
    this.second = t.getSeconds();
    this.emit();
  }

  private emit(): void {
    this.yearChange.emit(this.year);
    this.monthChange.emit(this.month);
    this.dayChange.emit(this.day);
    this.hourChange.emit(this.hour);
    this.minuteChange.emit(this.minute);
    this.secondChange.emit(this.second);
    this.dateChange.emit({
      year: this.year,
      month: this.month,
      day: this.day,
      hour: this.hour,
      minute: this.minute,
      second: this.second,
    });
  }
}
