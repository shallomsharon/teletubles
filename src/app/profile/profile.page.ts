import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AnimationController } from '@ionic/angular';

const STORAGE_USER_KEY = 'simobile_current_user';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})

export class ProfilePage implements OnInit {
  @ViewChild('aboutContent', { read: ElementRef })
  private pageContent!: ElementRef<HTMLElement>;

  @ViewChild('myProfileCard', { read: ElementRef })
  private profileCard!: ElementRef<HTMLElement>;

  constructor(private animationCtrl: AnimationController, private cdr: ChangeDetectorRef) { }

  username: string = '';
  fullname: string = '';

  ngOnInit() {
    this.loadCurrentUser();
  }

  ionViewWillEnter() {
    this.loadCurrentUser();
  }

  ionViewDidEnter() {
    this.animateProfileCard();
    this.animatePageSlide();
    this.loadCurrentUser();
  }

  loadCurrentUser() {
    this.username = localStorage.getItem('app_username') || '';
    this.fullname = localStorage.getItem('app_fullname') || '';
    this.cdr.detectChanges();
  }

  get displayName(): string {
    return this.fullname || this.username || 'Admin';
  }

  get displaySubtitle(): string {
    return this.username ? `@${this.username}` : 'Admin Tersayang';
  }

  animateProfileCard() {
    const fadeInAnimation = this.animationCtrl
      .create()
      .addElement(this.profileCard.nativeElement)
      .duration(1000)
      .iterations(1)
      .keyframes([
        { offset: 0, opacity: '0', transform: 'translateY(40px)' },
        { offset: 1, opacity: '1', transform: 'translateY(0)' },
      ]);

    fadeInAnimation.play();
  }
  animatePageSlide() {
    this.animationCtrl
      .create()
      .addElement(this.pageContent.nativeElement)
      .duration(500)
      .iterations(1)
      .fromTo('transform', 'translateX(80px)', 'translateX(0px)')
      .fromTo('opacity', '0', '1')
      .play();
  }
}
