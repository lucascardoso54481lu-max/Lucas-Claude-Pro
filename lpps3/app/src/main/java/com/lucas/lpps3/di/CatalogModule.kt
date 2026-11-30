package com.lucas.lpps3.di

import com.lucas.lpps3.ui.xmb.LibraryCatalogSource
import com.lucas.lpps3.ui.xmb.XmbCatalogSource
import dagger.Binds
import dagger.Module
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent

@Module
@InstallIn(SingletonComponent::class)
abstract class CatalogModule {
    @Binds
    abstract fun bindCatalogSource(impl: LibraryCatalogSource): XmbCatalogSource
}
