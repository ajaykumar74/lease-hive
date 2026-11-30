import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-feature-not-available',
    standalone: true,
    template: `
        <section class="feature-not-available card">
            <div class="feature-not-available__icon" aria-hidden="true"><i class="pi pi-clock"></i></div>
            <div>
                <h1>{{ featureName }}</h1>
                <div class="feature-not-available__banner" role="status">
                    <i class="pi pi-info-circle" aria-hidden="true"></i>
                    <span>Currently not available or implemented Feature.</span>
                </div>
            </div>
        </section>
    `,
    styles: [`
        .feature-not-available{align-items:center;display:flex;gap:1.5rem;justify-content:center;min-height:18rem;padding:2.5rem;text-align:center}.feature-not-available h1{font-size:1.5rem;margin:0 0 1rem}.feature-not-available__icon{align-items:center;background:color-mix(in srgb,var(--primary-color) 12%,transparent);border-radius:50%;color:var(--primary-color);display:flex;font-size:2rem;height:4.5rem;justify-content:center;width:4.5rem}.feature-not-available__banner{align-items:center;background:var(--highlight-bg);border:1px solid var(--highlight-text-color);border-radius:.5rem;color:var(--highlight-text-color);display:flex;gap:.6rem;justify-content:center;padding:1rem}
    `]
})
export class FeatureNotAvailableComponent {
    readonly featureName: string;

    constructor(route: ActivatedRoute) {
        this.featureName = route.snapshot.data['featureName'] ?? route.snapshot.data['title'] ?? 'Feature';
    }
}
