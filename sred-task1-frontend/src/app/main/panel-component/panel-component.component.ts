import { Component } from '@angular/core';
import { MainService } from '../main.service';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  standalone: false,
  selector: 'app-panel-component',
  templateUrl: './panel-component.component.html',
  styleUrl: './panel-component.component.scss'
})
export class PanelComponent {
  resyncLoader = false;

  subscriptionList: Subscription[] = [];

  constructor(public mainService: MainService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    if(this.getCookie('integration_id') && !this.mainService.integration) {
      this.mainService.integrationId = this.getCookie('integration_id') || '';
      this.loadIntegration();
    } else {
      const routeParamSub = this.route.queryParams.subscribe(async params => {
        const integrationId = params['integration_id'];
        const status = params['status'];
        if (integrationId && status === 'success') {
          this.mainService.integrationId = integrationId;
          try {
            this.loadIntegration();
          } catch (err) {
            console.warn('Failed to fetch integration for ', integrationId);
          }
        }
      });
      this.subscriptionList.push(routeParamSub);
    }
  }

  loadIntegration() {
    if(!this.mainService.integrationId) return;
    const integrationSub = this.mainService.loadIntegration(this.mainService.integrationId).subscribe({
      next: (res: any) => {
        console.log("res?.integration", res);
        document.cookie = `integration_id=${this.mainService.integrationId}; path=/; max-age=31536000`; // 1 year
        
        this.mainService.integration = res?.integration || null;
        // Remove query params from the URL so reloads won't re-process them
        this.router.navigate([], { queryParams: {}, replaceUrl: true });
        this.resync();
      },
      error: (err) => {
        console.log("res?.integration", err);
       this.mainService.integration = null
      }
        
    });
    this.subscriptionList.push(integrationSub);
  }

  connect() {
    this.mainService.startConnect();
  }

  remove() {
    document.cookie = `integration_id=; path=/; max-age=0`; // Delete cookie
    if (!this.mainService.integration) return;
    const removeIntegrationSub = this.mainService.removeIntegration(this.mainService.integrationId).subscribe(() => {
      this.mainService.integration = null;
      alert('Integration removed');
    });
    this.subscriptionList.push(removeIntegrationSub);
  }

  resync() {
    if (!this.mainService.integration) return;
    this.resyncLoader = true;
    alert('Intergration connected, Syncing data in background');
    const resyncIntegrationSub = this.mainService.resyncIntegration(this.mainService.integrationId).subscribe({
      next: (res: any) => {
        this.resyncLoader = false;
      },
      error: (err) => {
        this.resyncLoader = false;
        alert('Error syncing data: ' + err.message || err);
      }
    });
    this.subscriptionList.push(resyncIntegrationSub);
  }

  getCookie(name:string) {
    if(!name) return null;
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for(let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
  }

  ngOnDestroy() {
    this.subscriptionList.forEach(sub => sub.unsubscribe());
  }
}