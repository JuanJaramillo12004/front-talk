import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Websocket } from './services/websocket';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App implements OnInit {
  constructor(private ws: Websocket) {}

  ngOnInit() {
    // SOLO conecta si hay token
    if (localStorage.getItem('access_token')) {
      this.ws.connect();
    }
  }
}