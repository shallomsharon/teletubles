import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface Account {
    id: number | string;
    username: string;
    password: string;
}

@Service()
export class Simobile {
    private readonly http = inject(HttpClient);
    private readonly url = `${environment.apiUrl}/accounts`;

    getAccounts(): Observable<Account[]> {
        return this.http.get<Account[]>(this.url);
    }
}