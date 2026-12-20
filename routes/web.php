<?php

use App\Http\Controllers\Admin\AdminAnnouncementController;
use App\Http\Controllers\Admin\AdminCategoryController;
use App\Http\Controllers\Admin\AdminDepositController;
use App\Http\Controllers\Admin\AdminFeedbackController;
use App\Http\Controllers\Admin\AdminManualOrderController;
use App\Http\Controllers\Admin\AdminProviderController;
use App\Http\Controllers\Admin\AdminServiceController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DepositController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use Illuminate\Support\Facades\Route;

Route::get('/', [ServiceController::class, 'index'])->name('services.index');
Route::get('/order', [ServiceController::class, 'index'])->name('services.order');
Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');

Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');
    Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [AuthController::class, 'register'])->name('register.store');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::post('/orders', [OrderController::class, 'store'])->name('orders.store');
    Route::post('/orders/{order}/refill', [OrderController::class, 'refill'])->name('orders.refill');
    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');

    Route::get('/deposit', [DepositController::class, 'index'])->name('deposit.index');
    Route::post('/deposit', [DepositController::class, 'store'])->name('deposit.store');

    Route::post('/feedbacks', [FeedbackController::class, 'store'])->name('feedbacks.store');

    Route::prefix('admin')->name('admin.')->middleware('admin')->group(function () {
        Route::get('/', [AdminServiceController::class, 'index'])->name('dashboard');
        Route::post('/services/sync', [AdminServiceController::class, 'sync'])->name('services.sync');
        Route::post('/services/remap', [AdminServiceController::class, 'remap'])->name('services.remap');
        Route::post('/services/bulk-markup', [AdminServiceController::class, 'bulkMarkup'])->name('services.bulk-markup');
        Route::post('/services/manual', [AdminServiceController::class, 'storeManual'])->name('services.manual.store');
        Route::patch('/services/{service}', [AdminServiceController::class, 'update'])->name('services.update');

        Route::post('/categories', [AdminCategoryController::class, 'store'])->name('categories.store');
        Route::patch('/categories/{category}', [AdminCategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])->name('categories.destroy');

        Route::patch('/manual-orders/{order}', [AdminManualOrderController::class, 'update'])->name('manual-orders.update');

        Route::post('/providers', [AdminProviderController::class, 'store'])->name('providers.store');
        Route::patch('/providers/{provider}', [AdminProviderController::class, 'update'])->name('providers.update');
        Route::delete('/providers/{provider}', [AdminProviderController::class, 'destroy'])->name('providers.destroy');

        Route::post('/deposits/{transaction}/approve', [AdminDepositController::class, 'approve'])->name('deposits.approve');
        Route::post('/deposits/{transaction}/reject', [AdminDepositController::class, 'reject'])->name('deposits.reject');

        Route::post('/announcements', [AdminAnnouncementController::class, 'store'])->name('announcements.store');
        Route::patch('/announcements/{announcement}', [AdminAnnouncementController::class, 'update'])->name('announcements.update');
        Route::delete('/announcements/{announcement}', [AdminAnnouncementController::class, 'destroy'])->name('announcements.destroy');

        Route::patch('/feedbacks/{feedback}', [AdminFeedbackController::class, 'update'])->name('feedbacks.update');
        Route::delete('/feedbacks/{feedback}', [AdminFeedbackController::class, 'destroy'])->name('feedbacks.destroy');
    });
});
