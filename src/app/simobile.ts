import { Service, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Service()
export class Simobile {
    private readonly http = inject(HttpClient);

    login(username: string, password: string): Observable<any> {
        const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
        const body = new URLSearchParams();
        body.set('username', username);
        body.set('password', password);
        const urlEncodedData = body.toString();

        return this.http.post("https://ubaya.fun/hybrid/160424025/login.php", urlEncodedData, { headers });
    }
}
