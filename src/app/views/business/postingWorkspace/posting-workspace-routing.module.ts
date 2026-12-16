import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostingWorkspaceComponent } from './posting-workspace.component';
const routes: Routes = [
    { path: 'posting', component: PostingWorkspaceComponent, data: { postingView: 'workbench', title: 'Posting Workbench', breadcrumb: 'Posting Workbench' } },
    { path: 'posting-exceptions', component: PostingWorkspaceComponent, data: { postingView: 'exceptions', title: 'Posting Exceptions', breadcrumb: 'Posting Exceptions' } },
    { path: 'posting-history', component: PostingWorkspaceComponent, data: { postingView: 'history', title: 'Posting History', breadcrumb: 'Posting History' } }
];
@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] }) export class PostingWorkspaceRoutingModule { }
