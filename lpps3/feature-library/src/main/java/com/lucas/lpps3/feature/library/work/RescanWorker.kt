package com.lucas.lpps3.feature.library.work

import android.content.Context
import androidx.hilt.work.HiltWorker
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.lucas.lpps3.feature.library.LibraryRepository
import dagger.assisted.Assisted
import dagger.assisted.AssistedInject
import java.util.concurrent.TimeUnit

/** Reescaneia a pasta LPPS3 em segundo plano. */
@HiltWorker
class RescanWorker @AssistedInject constructor(
    @Assisted context: Context,
    @Assisted params: WorkerParameters,
    private val repository: LibraryRepository,
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result {
        repository.rescan()
        return Result.success()
    }

    companion object {
        private const val PERIODIC = "lpps3-rescan-periodic"
        private const val ON_START = "lpps3-rescan-start"

        /** A cada 12 h, e uma vez ao abrir o app. */
        fun schedule(context: Context) {
            val wm = WorkManager.getInstance(context)
            wm.enqueueUniquePeriodicWork(
                PERIODIC,
                ExistingPeriodicWorkPolicy.KEEP,
                PeriodicWorkRequestBuilder<RescanWorker>(12, TimeUnit.HOURS).build(),
            )
            wm.enqueueUniqueWork(ON_START, ExistingWorkPolicy.REPLACE, OneTimeWorkRequestBuilder<RescanWorker>().build())
        }
    }
}
