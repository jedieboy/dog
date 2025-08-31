import { Component } from '@angular/core';
import { Dogs } from '../services/dogs';
import { Router } from '@angular/router';
import { firstValueFrom, forkJoin } from 'rxjs';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  dogs: any[] = [];
  userDogs: string[] = [];

  displayedDogs: any[] = [];   
  batchSize = 10;              
  currentIndex = 0;
  constructor(private dogService: Dogs, private auth: AuthService, private router: Router) { }
  ngOnInit() {
    this.fetchData();
  }
  fetchData(){
    this.dogService.getListOfDogs().subscribe((breeds: any) => {
      this.dogs = breeds
        .map((d: any) => ({ ...d, image: null }))
        .filter((d: any) => d); 

      this.loadNextBatch();
    });
  }
  toggleLike(dog: any) {
    const likedDogs = this.dogs.filter(d => d.liked_by_current_user);
    if (!dog.liked_by_current_user && likedDogs.length >= 3) {
      alert('You can only like up to 3 dogs.');
      return;
    }
    dog.liked_by_current_user = !dog.liked_by_current_user;        
    if (dog.liked_by_current_user) {
      this.dogService.likeDog(dog.name).subscribe((updated: any) => {        
        dog.liked_by = updated.liked_by;
        dog.liked_by_current_user = updated.liked_by_current_user;
      });
    } else {
      this.dogService.unlikeDog(dog.name).subscribe((updated: any) => {
        dog.liked_by = updated.liked_by;
        dog.liked_by_current_user = updated.liked_by_current_user;
      });
    }
  }

  loadNextBatch(event?: any) {
    const nextBatch = this.dogs.slice(this.currentIndex, this.currentIndex + this.batchSize);

    nextBatch.forEach(dog => {
      this.dogService.getDogImage(dog.name).subscribe((img: any) => {
        if (img?.image) {
          dog.image = img.image;
          this.displayedDogs.push(dog);
        }
      });
    });

    this.currentIndex += this.batchSize;

    if (event) event.target.complete();

    if (this.currentIndex >= this.dogs.length && event) {
      event.target.disabled = true;
    }
  }

  loadMoreDogs(event: any) {
    this.loadNextBatch(event);
  }

  logout(){
    this.auth.logout().then(() => {
      this.router.navigate(['/login']);
    }).catch(err => {
      console.error('Logout error', err);
    });
  }
}
