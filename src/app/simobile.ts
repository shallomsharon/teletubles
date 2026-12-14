import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Service()
export class Simobile {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/login.php`;

    login(username: string, password: string): Observable<any> {
        const headers = new HttpHeaders({
            'Content-Type': 'application/x-www-form-urlencoded',
        });

        const body = new URLSearchParams();
        body.set('username', username);
        body.set('password', password);
        const urlEncodedData = body.toString();

        return this.http.post(this.apiUrl, urlEncodedData, { headers });
    }
}