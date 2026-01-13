import { Component } from '@angular/core';

@Component({
  selector: 'app-products',
  imports: [],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent {

  products = [
    {id: 1, name: "stylo", quantity: 200} ,
    {id: 2, name: "cup", quantity: 500},
    {id: 3, name: "table", quantity: 60}
  ]
}
