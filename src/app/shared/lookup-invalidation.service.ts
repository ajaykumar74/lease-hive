import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

/**
 * Broadcasts successful API writes without coupling HTTP interceptors or CRUD
 * services to the lookup cache implementation.
 */
@Injectable({ providedIn: 'root' })
export class LookupInvalidationService {
  private readonly resourceChangedSubject = new Subject<string>();

  resourceChanged(): Observable<string> {
    return this.resourceChangedSubject.asObservable();
  }

  notify(resourceUrl: string): void {
    this.resourceChangedSubject.next(resourceUrl);
  }
}
