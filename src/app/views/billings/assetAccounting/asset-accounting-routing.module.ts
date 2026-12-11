import { NgModule } from '@angular/core'; import { RouterModule, Routes } from '@angular/router'; import { AssetAccountingComponent } from './asset-accounting.component';
const routes: Routes = [{ path: '', component: AssetAccountingComponent }];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] }) export class AssetAccountingRoutingModule {}
