<?php

use App\Http\Controllers\Admin\AdminAnnouncementController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminDepositController;
use App\Http\Controllers\Admin\AdminFeedbackController;
use App\Http\Controllers\Admin\AdminManualOrderController;
use App\Http\Controllers\Admin\AdminServiceController;
use App\Http\Controllers\DepositController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/services', [ServiceController::class, 'index'])->name('api.services.index');
Route::post('/locale', [LocaleController::class, 'update'])->name('api.locale.update');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        $user = $request->user();

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'balance_vnd' => (float) $user->balance_vnd,
            'is_admin' => (bool) $user->is_admin,
        ]);
    });

    Route::get('/orders', [OrderController::class, 'index'])->name('api.orders.index');
    Route::post('/orders', [OrderController::class, 'store'])->name('api.orders.store');
    Route::post('/orders/{order}/refill', [OrderController::class, 'refill'])->name('api.orders.refill');
    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel'])->name('api.orders.cancel');

    Route::get('/deposits', [DepositController::class, 'index'])->name('api.deposits.index');
    Route::post('/deposits', [DepositController::class, 'store'])->name('api.deposits.store');

    Route::post('/feedbacks', [FeedbackController::class, 'store'])->name('api.feedbacks.store');

    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/services', [AdminServiceController::class, 'index'])->name('api.admin.services.index');
        Route::post('/services/sync', [AdminServiceController::class, 'sync'])->name('api.admin.services.sync');
        Route::post('/services/remap', [AdminServiceController::class, 'remap'])->name('api.admin.services.remap');
        Route::post('/services/bulk-markup', [AdminServiceController::class, 'bulkMarkup'])->name('api.admin.services.bulk-markup');
        Route::post('/services/manual', [AdminServiceController::class, 'storeManual'])->name('api.admin.services.manual.store');
        Route::patch('/services/{service}', [AdminServiceController::class, 'update'])->name('api.admin.services.update');

        Route::post('/categories', [AdminCategoryController::class, 'store'])->name('api.admin.categories.store');
        Route::patch('/categories/{category}', [AdminCategoryController::class, 'update'])->name('api.admin.categories.update');
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])->name('api.admin.categories.destroy');

        Route::patch('/manual-orders/{order}', [AdminManualOrderController::class, 'update'])->name('api.admin.manual-orders.update');

        Route::get('/deposits', [AdminDepositController::class, 'index'])->name('api.admin.deposits.index');
        Route::post('/deposits/{transaction}/approve', [AdminDepositController::class, 'approve'])->name('api.admin.deposits.approve');
        Route::post('/deposits/{transaction}/reject', [AdminDepositController::class, 'reject'])->name('api.admin.deposits.reject');

        Route::post('/announcements', [AdminAnnouncementController::class, 'store'])->name('api.admin.announcements.store');
        Route::patch('/announcements/{announcement}', [AdminAnnouncementController::class, 'update'])->name('api.admin.announcements.update');
        Route::delete('/announcements/{announcement}', [AdminAnnouncementController::class, 'destroy'])->name('api.admin.announcements.destroy');

        Route::patch('/feedbacks/{feedback}', [AdminFeedbackController::class, 'update'])->name('api.admin.feedbacks.update');
        Route::delete('/feedbacks/{feedback}', [AdminFeedbackController::class, 'destroy'])->name('api.admin.feedbacks.destroy');
    });
});
