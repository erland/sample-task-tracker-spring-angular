import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './overview-page.component.html'
})
export class OverviewPageComponent {}
